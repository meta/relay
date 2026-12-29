/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

use std::collections::HashMap;
use std::collections::HashSet;
use std::collections::VecDeque;
use std::marker::PhantomData;
use std::sync::Arc;

use common::Diagnostic;
use common::DiagnosticsResult;
use common::Location;
use common::NamedItem;
use common::PointerAddress;
#[cfg(not(target_arch = "wasm32"))]
use common::sync::ParallelIterator;
use common::sync::par_iter;
use dashmap::DashMap;
use dashmap::DashSet;
use errors::par_try_map;
use errors::validate_map;
use graphql_ir::Argument;
use graphql_ir::Field as IRField;
use graphql_ir::FragmentDefinition;
use graphql_ir::FragmentDefinitionName;
use graphql_ir::LinkedField;
use graphql_ir::OperationDefinition;
use graphql_ir::Program;
use graphql_ir::ScalarField;
use graphql_ir::Selection;
use graphql_ir::node_identifier::LocationAgnosticBehavior;
use intern::Lookup;
use intern::string_key::StringKey;
use relay_config::ProjectConfig;
use rustc_hash::FxBuildHasher;
use schema::FieldID;
use schema::SDLSchema;
use schema::Schema;
use schema::Type;
use schema::TypeReference;
use thiserror::Error;

use self::ignoring_type_and_location::arguments_equals;

/// Note:set `further_optimization` will enable: (1) cache the paired-fields; and (2) avoid duplicate fragment validations in multi-core machines.
pub fn validate_selection_conflict<B: LocationAgnosticBehavior + Sync>(
    program: &Program,
    project_config: &ProjectConfig,
    further_optimization: bool,
) -> DiagnosticsResult<()> {
    let optimized =
        ValidateSelectionConflict::<B>::new(program, project_config, further_optimization, true)
            .validate_program(program);
    if optimized.is_err() {
        // Re-run the original validation to preserve every diagnostic and its order.
        return ValidateSelectionConflict::<B>::new(
            program,
            project_config,
            further_optimization,
            false,
        )
        .validate_program(program);
    }
    optimized
}

#[derive(Clone, PartialEq, Debug)]
enum Field<'s> {
    LinkedField(&'s LinkedField),
    ScalarField(&'s ScalarField),
}

type Fields<'s> = HashMap<StringKey, Vec<Field<'s>>, intern::BuildIdHasher<u32>>;

/// Bundles the inputs `validate_field_pair` needs for one (existing, new) field
/// comparison. Grouped to keep the function under clippy's argument-count limit
/// and to make call sites read like a single logical "pair to validate".
struct FieldPairCtx<'a, 's> {
    existing_field: &'a Field<'s>,
    field: &'a Field<'s>,
    key: StringKey,
    fields_mutually_exclusive: bool,
    l_definition: &'a schema::definitions::Field,
    r_definition: &'a schema::definitions::Field,
}

struct ValidateSelectionConflict<'s, TBehavior: LocationAgnosticBehavior> {
    program: &'s Program,
    project_config: &'s ProjectConfig,
    fragment_cache: DashMap<StringKey, Arc<Fields<'s>>, intern::BuildIdHasher<u32>>,
    fields_cache: DashMap<PointerAddress, Arc<Fields<'s>>, FxBuildHasher>,
    further_optimization: bool,
    verified_fields_pair: DashSet<(PointerAddress, PointerAddress, bool), FxBuildHasher>,
    deduplicate: bool,
    _behavior: PhantomData<TBehavior>,
}

impl<'s, B: LocationAgnosticBehavior + Sync> ValidateSelectionConflict<'s, B> {
    fn new(
        program: &'s Program,
        project_config: &'s ProjectConfig,
        further_optimization: bool,
        deduplicate: bool,
    ) -> Self {
        Self {
            program,
            project_config,
            fragment_cache: Default::default(),
            fields_cache: DashMap::with_hasher(FxBuildHasher),
            further_optimization,
            deduplicate,
            verified_fields_pair: DashSet::with_hasher(FxBuildHasher),
            _behavior: PhantomData::<B>,
        }
    }

    fn validate_program(&self, program: &'s Program) -> DiagnosticsResult<()> {
        if self.further_optimization {
            self.prewarm_fragments(program)?;
        }

        par_try_map(&program.operations, |operation| {
            self.validate_operation(operation)
        })?;
        Ok(())
    }

    fn prewarm_fragments(&self, program: &'s Program) -> DiagnosticsResult<()> {
        // Validate the fragments in topology order.
        let mut unclaimed_fragment_queue: VecDeque<FragmentDefinitionName> = VecDeque::new();

        // Construct the dependency graph, which is represented by two maps:
        // DAG1: fragment K -> Used by: {Fragment v_1, v_2, v_3, ...}
        // DAG2: fragment K -> Spreading: {Fragment v_1, v_2, v_3, ...}
        let mut dag_used_by: HashMap<FragmentDefinitionName, HashSet<FragmentDefinitionName>> =
            HashMap::new();
        let mut dag_spreading: HashMap<FragmentDefinitionName, HashSet<FragmentDefinitionName>> =
            HashMap::new();
        for fragment in program.fragments() {
            let fragment_ = fragment.name.item;
            let spreads = fragment
                .selections
                .iter()
                .flat_map(|s| s.spreaded_fragments())
                .collect::<Vec<_>>();

            for spread in &spreads {
                let spread_ = spread.fragment.item;
                // got "fragment_" spreads "...spread_"
                dag_used_by.entry(spread_).or_default().insert(fragment_);
                dag_spreading.entry(fragment_).or_default().insert(spread_);
            }
            if spreads.is_empty() {
                unclaimed_fragment_queue.push_back(fragment_);
            }
        }

        let mut all_errors = vec![];
        let dummy_hashset = HashSet::new();
        // Process the topology-ordered fragment queue one BFS level at a time.
        // Within a level, every fragment has all its dependencies validated and
        // cached (in `fragment_cache`, a DashMap), so the fragments at this
        // level are independent of each other and can validate in parallel.
        // Dependency-graph maintenance (queue updates) stays sequential — it's
        // cheap and avoids needing concurrent `dag_spreading`.
        while !unclaimed_fragment_queue.is_empty() {
            let level: Vec<FragmentDefinitionName> = unclaimed_fragment_queue.drain(..).collect();
            let level_errors: Vec<Diagnostic> = par_iter(&level)
                .filter_map(|visiting| {
                    self.validate_and_collect_fragment(
                        program
                            .fragment(*visiting)
                            .expect("fragment must have been registered"),
                    )
                    .err()
                })
                .flatten()
                .collect();
            all_errors.extend(level_errors);

            for visiting in level {
                for used_by in dag_used_by.get(&visiting).unwrap_or(&dummy_hashset) {
                    // fragment "used_by" now can assume "...now" cached.
                    let entries = dag_spreading.entry(*used_by).or_default();
                    entries.remove(&visiting);
                    if entries.is_empty() {
                        unclaimed_fragment_queue.push_back(*used_by);
                    }
                }
            }
        }
        if all_errors.is_empty() {
            Ok(())
        } else {
            all_errors.sort_by_key(|d| d.location());
            Err(all_errors)
        }
    }

    fn validate_operation(&self, operation: &'s OperationDefinition) -> DiagnosticsResult<()> {
        self.validate_selections(&operation.selections)?;
        Ok(())
    }

    fn validate_selections(&self, selections: &'s [Selection]) -> DiagnosticsResult<Fields<'s>> {
        let mut fields = Default::default();
        validate_map(selections, |selection| {
            self.validate_selection(&mut fields, selection)
        })?;
        Ok(fields)
    }

    fn validate_selection(
        &self,
        fields: &mut Fields<'s>,
        selection: &'s Selection,
    ) -> DiagnosticsResult<()> {
        match selection {
            Selection::LinkedField(field) => {
                if !self.should_validate_selection(field.definition.item) {
                    return Ok(());
                }
                self.validate_linked_field_selections(field)?;
                let field = Field::LinkedField(field.as_ref());
                self.validate_and_insert_field_selection(fields, &field, false)
            }
            Selection::ScalarField(field) => {
                if !self.should_validate_selection(field.definition.item) {
                    return Ok(());
                }
                let field = Field::ScalarField(field.as_ref());
                self.validate_and_insert_field_selection(fields, &field, false)
            }
            Selection::Condition(condition) => {
                let new_fields = self.validate_selections(&condition.selections)?;
                self.validate_and_merge_fields(fields, &new_fields, false)
            }
            Selection::InlineFragment(fragment) => {
                let new_fields = self.validate_selections(&fragment.selections)?;
                self.validate_and_merge_fields(fields, &new_fields, false)
            }
            Selection::FragmentSpread(spread) => {
                let fragment = self.program.fragment(spread.fragment.item).unwrap();
                let new_fields = self.validate_and_collect_fragment(fragment)?;
                self.validate_and_merge_fields(fields, &new_fields, false)
            }
        }
    }

    fn should_validate_selection(&self, field_id: FieldID) -> bool {
        let schema_field = self.program.schema.field(field_id);
        let unselectable_directive_name = self
            .project_config
            .schema_config
            .unselectable_directive_name;
        schema_field
            .directives
            .named(unselectable_directive_name)
            .is_none()
    }

    fn validate_and_collect_fragment(
        &self,
        fragment: &'s FragmentDefinition,
    ) -> DiagnosticsResult<Arc<Fields<'s>>> {
        if let Some(cached) = self.fragment_cache.get(&fragment.name.item.0) {
            return Ok(Arc::clone(&cached));
        }
        match self.validate_selections(&fragment.selections) {
            Ok(fields) => {
                let fields = Arc::new(fields);
                self.fragment_cache
                    .insert(fragment.name.item.0, Arc::clone(&fields));
                Ok(fields)
            }
            Err(errors) => {
                // Cache empty fields to avoid redundant re-validation of this
                // fragment by dependent fragments or operations.
                let fields: Arc<Fields<'s>> = Arc::new(Default::default());
                self.fragment_cache
                    .insert(fragment.name.item.0, Arc::clone(&fields));
                Err(errors)
            }
        }
    }

    fn validate_linked_field_selections(
        &self,
        field: &'s LinkedField,
    ) -> DiagnosticsResult<Arc<Fields<'s>>> {
        let key = PointerAddress::new(field);
        if let Some(fields) = self.fields_cache.get(&key) {
            return Ok(Arc::clone(&fields));
        }
        let fields = Arc::new(self.validate_selections(&field.selections)?);
        self.fields_cache.insert(key, Arc::clone(&fields));
        Ok(fields)
    }

    fn validate_and_merge_fields(
        &self,
        left: &mut Fields<'s>,
        right: &Fields<'s>,
        parent_fields_mutually_exclusive: bool,
    ) -> DiagnosticsResult<()> {
        validate_map(right.values().flatten(), |field| {
            self.validate_and_insert_field_selection(left, field, parent_fields_mutually_exclusive)
        })
    }

    /// Validates cross-compatibility between two Fields maps without mutating
    /// either. Used when the merged result will be discarded, e.g. recursive
    /// linked field sub-selection validation. Both maps are already
    /// self-consistent, so we only need to check fields from `right` against
    /// matching entries in `left`.
    fn validate_fields_overlap(
        &self,
        left: &Fields<'s>,
        right: &Fields<'s>,
        parent_fields_mutually_exclusive: bool,
    ) -> DiagnosticsResult<()> {
        validate_map(right.values().flatten(), |field| {
            self.validate_field_overlap(left, field, parent_fields_mutually_exclusive)
        })
    }

    fn ambiguous_field_type_error(
        &self,
        key: StringKey,
        l_definition: &schema::definitions::Field,
        r_definition: &schema::definitions::Field,
        l_loc: Location,
        r_loc: Location,
    ) -> Diagnostic {
        Diagnostic::error(
            ValidationMessage::AmbiguousFieldType {
                response_key: key,
                l_name: l_definition.name.item,
                r_name: r_definition.name.item,
                l_type_string: self.program.schema.get_type_string(&l_definition.type_),
                r_type_string: self.program.schema.get_type_string(&r_definition.type_),
            },
            l_loc,
        )
        .annotate("the other field", r_loc)
    }

    /// Validates a single (existing_field, field) pair for selection conflicts.
    /// Pushes any validation errors into `errors`. Returns `Err` only for fatal
    /// errors from recursive sub-selection validation (propagated with `?`).
    fn validate_field_pair(
        &self,
        pair: FieldPairCtx<'_, 's>,
        errors: &mut Vec<Diagnostic>,
    ) -> DiagnosticsResult<()> {
        let FieldPairCtx {
            existing_field,
            field,
            key,
            fields_mutually_exclusive,
            l_definition,
            r_definition,
        } = pair;
        match (existing_field, &field) {
            (Field::LinkedField(l), Field::LinkedField(r)) => {
                if !fields_mutually_exclusive
                    && let Err(err) = self.validate_same_field(
                        key,
                        l_definition.name.item,
                        r_definition.name.item,
                        *l,
                        *r,
                    )
                {
                    errors.push(err);
                };
                if !fields_mutually_exclusive
                    && let Err(err) = self.validate_match_conflict(key, l, r)
                {
                    errors.push(err);
                }
                if has_same_type_reference_wrapping(&l_definition.type_, &r_definition.type_) {
                    let l_fields = self.validate_linked_field_selections(l)?;
                    let r_fields = self.validate_linked_field_selections(r)?;

                    if let Err(errs) = self.validate_fields_overlap(
                        &l_fields,
                        &r_fields,
                        fields_mutually_exclusive,
                    ) {
                        errors.extend(errs);
                    }
                } else {
                    errors.push(self.ambiguous_field_type_error(
                        key,
                        l_definition,
                        r_definition,
                        l.definition.location,
                        r.definition.location,
                    ));
                }
            }
            (Field::ScalarField(l), Field::ScalarField(r)) => {
                if !fields_mutually_exclusive {
                    if let Err(err) = self.validate_same_field(
                        key,
                        l_definition.name.item,
                        r_definition.name.item,
                        *l,
                        *r,
                    ) {
                        errors.push(err);
                    };
                } else if l_definition.type_ != r_definition.type_ {
                    errors.push(self.ambiguous_field_type_error(
                        key,
                        l_definition,
                        r_definition,
                        l.definition.location,
                        r.definition.location,
                    ));
                }
            }
            (existing_field, _) => {
                errors.push(self.ambiguous_field_type_error(
                    key,
                    l_definition,
                    r_definition,
                    existing_field.loc(),
                    field.loc(),
                ));
            }
        }
        Ok(())
    }

    /// Validates a field against all existing fields under its response key.
    /// Returns `Ok(true)` if an exact match was found (field already exists),
    /// `Ok(false)` if all pairs validated successfully, or `Err` on validation
    /// errors.
    fn validate_field_in_set(
        &self,
        existing: &[Field<'s>],
        field: &Field<'s>,
        key: StringKey,
        parent_fields_mutually_exclusive: bool,
    ) -> Result<bool, Vec<Diagnostic>> {
        let mut errors = vec![];
        let addr1 = field.pointer_address();
        let mut validated_mutually_exclusive_pair = false;

        for existing_field in existing {
            if field == existing_field {
                return if errors.is_empty() {
                    Ok(true)
                } else {
                    Err(errors)
                };
            }

            let addr2 = existing_field.pointer_address();
            if self.further_optimization
                && self.verified_fields_pair.contains(&(
                    addr1,
                    addr2,
                    parent_fields_mutually_exclusive,
                ))
            {
                continue;
            }

            let l_definition = existing_field.get_field_definition(&self.program.schema);
            let r_definition = field.get_field_definition(&self.program.schema);

            let fields_mutually_exclusive = parent_fields_mutually_exclusive
                || l_definition.parent_type != r_definition.parent_type
                    && matches!(
                        (l_definition.parent_type, r_definition.parent_type),
                        (Some(Type::Object(_)), Some(Type::Object(_)))
                    );

            if self.further_optimization
                && fields_mutually_exclusive
                && validated_mutually_exclusive_pair
            {
                self.verified_fields_pair
                    .insert((addr1, addr2, parent_fields_mutually_exclusive));
                continue;
            }

            self.validate_field_pair(
                FieldPairCtx {
                    existing_field,
                    field,
                    key,
                    fields_mutually_exclusive,
                    l_definition,
                    r_definition,
                },
                &mut errors,
            )?;

            if fields_mutually_exclusive {
                validated_mutually_exclusive_pair = true;
            }

            if self.further_optimization {
                self.verified_fields_pair
                    .insert((addr1, addr2, parent_fields_mutually_exclusive));
            }
        }
        if errors.is_empty() {
            Ok(false)
        } else {
            Err(errors)
        }
    }

    /// Like `validate_and_insert_field_selection` but read-only: validates a
    /// field against existing fields under the same response key without
    /// inserting it. For linked field pairs, recurses via
    /// `validate_fields_overlap` to avoid `Arc::make_mut` clones.
    fn validate_field_overlap(
        &self,
        fields: &Fields<'s>,
        field: &Field<'s>,
        parent_fields_mutually_exclusive: bool,
    ) -> DiagnosticsResult<()> {
        let key = field.get_response_key(&self.program.schema);
        let existing = match fields.get(&key) {
            Some(existing) => existing,
            None => return Ok(()),
        };
        self.validate_field_in_set(existing, field, key, parent_fields_mutually_exclusive)?;
        Ok(())
    }

    fn validate_and_insert_field_selection(
        &self,
        fields: &mut Fields<'s>,
        field: &Field<'s>,
        parent_fields_mutually_exclusive: bool,
    ) -> DiagnosticsResult<()> {
        let key = field.get_response_key(&self.program.schema);
        if !fields.contains_key(&key) {
            fields.entry(key).or_default().push(field.clone());
            return Ok(());
        }

        let already_exists = self.validate_field_in_set(
            fields.get(&key).unwrap(),
            field,
            key,
            parent_fields_mutually_exclusive,
        )?;

        if !already_exists {
            let existing = fields.entry(key).or_default();
            // Fields that differ only in source location behave identically during
            // conflict validation. Keep one representative to avoid quadratic
            // comparisons when many fragments repeat the same selections.
            if self.deduplicate
                && existing
                    .iter()
                    .take(4)
                    .any(|existing_field| equivalent::fields(existing_field, field))
            {
                return Ok(());
            }
            existing.push(field.clone());
        }
        Ok(())
    }

    fn validate_same_field<F: IRField>(
        &self,
        response_key: StringKey,
        l_name: StringKey,
        r_name: StringKey,
        l: &F,
        r: &F,
    ) -> Result<(), Diagnostic> {
        if l_name != r_name {
            Err(Diagnostic::error(
                ValidationMessage::AmbiguousFieldAlias {
                    response_key,
                    l_name,
                    r_name,
                },
                l.definition().location,
            )
            .annotate("the other field", r.definition().location))
        } else if !(arguments_equals::<B>(l.arguments(), r.arguments())) {
            Err(self.create_conflicting_fields_error(
                response_key,
                l.definition().location,
                l.arguments(),
                r.definition().location,
                r.arguments(),
            ))
        } else {
            let left_stream_directive = l
                .directives()
                .iter()
                .find(|d| d.name.item.0.lookup() == "stream");
            let right_stream_directive = r
                .directives()
                .iter()
                .find(|d| d.name.item.0.lookup() == "stream");
            match (left_stream_directive, right_stream_directive) {
                (Some(_), None) => Err(Diagnostic::error(
                    ValidationMessage::StreamConflictOnlyUsedInOnePlace { response_key },
                    l.definition().location,
                )
                .annotate("not marked in", r.definition().location)),
                (None, Some(_)) => Err(Diagnostic::error(
                    ValidationMessage::StreamConflictOnlyUsedInOnePlace { response_key },
                    r.definition().location,
                )
                .annotate("not marked in", l.definition().location)),
                (Some(_), Some(_)) => Err(Diagnostic::error(
                    ValidationMessage::StreamConflictUsedInMultiplePlaces { response_key },
                    l.definition().location,
                )
                .annotate("the other field", r.definition().location)),
                (None, None) => Ok(()),
            }
        }
    }

    /// Check if two linked fields both have @match but with different matched
    /// type sets.  When two fragments are composed in a query and both use
    /// @match on the same field with different type configurations, the
    /// resulting supported arguments or module selections will conflict.
    fn validate_match_conflict(
        &self,
        response_key: StringKey,
        l: &LinkedField,
        r: &LinkedField,
    ) -> Result<(), Diagnostic> {
        let l_has_match = l
            .directives
            .iter()
            .any(|d| d.name.item.0.lookup() == "match");
        let r_has_match = r
            .directives
            .iter()
            .any(|d| d.name.item.0.lookup() == "match");
        if !l_has_match || !r_has_match {
            return Ok(());
        }

        let l_types = Self::collect_match_types(self.program, &l.selections);
        let r_types = Self::collect_match_types(self.program, &r.selections);

        if l_types != r_types {
            Err(Diagnostic::error(
                ValidationMessage::MatchConflictUsedInMultiplePlaces { response_key },
                l.definition.location,
            )
            .annotate("the other field", r.definition.location))
        } else {
            Ok(())
        }
    }

    /// Collect the set of matched type conditions from a @match field's
    /// selections.  Handles both pre-transform (FragmentSpread with @module)
    /// and post-transform (InlineFragment with type_condition) IR.
    fn collect_match_types(program: &Program, selections: &[Selection]) -> HashSet<Type> {
        let mut types = HashSet::new();
        for selection in selections {
            match selection {
                Selection::InlineFragment(f) => {
                    if let Some(type_condition) = f.type_condition {
                        types.insert(type_condition);
                    }
                }
                Selection::FragmentSpread(spread) => {
                    if let Some(fragment) = program.fragment(spread.fragment.item) {
                        types.insert(fragment.type_condition);
                    }
                }
                _ => {}
            }
        }
        types
    }

    fn create_conflicting_fields_error(
        &self,
        field_name: StringKey,
        location_a: Location,
        arguments_a: &[Argument],
        location_b: Location,
        arguments_b: &[Argument],
    ) -> Diagnostic {
        let arguments_a_printed = graphql_text_printer::print_arguments(
            &self.program.schema,
            arguments_a,
            graphql_text_printer::PrinterOptions::default(),
        );
        let arguments_b_printed = graphql_text_printer::print_arguments(
            &self.program.schema,
            arguments_b,
            graphql_text_printer::PrinterOptions::default(),
        );

        Diagnostic::error(
            ValidationMessage::InvalidSameFieldWithDifferentArguments {
                field_name,
                arguments_a: arguments_a_printed.clone(),
            },
            location_a,
        )
        .annotate(
            format!(
                "which conflicts with this field with applied argument values {}",
                &arguments_b_printed,
            ),
            location_b,
        )
        .metadata_for_machine("err", "InvalidSameFieldWithDifferentArguments")
        .metadata_for_machine("field_name", field_name.lookup())
        .metadata_for_machine("arg_a", arguments_a_printed)
        .metadata_for_machine("arg_b", arguments_b_printed)
        .metadata_for_machine("loc_a", format!("{location_a:?}"))
        .metadata_for_machine("loc_b", format!("{location_b:?}"))
    }
}

fn has_same_type_reference_wrapping(l: &TypeReference<Type>, r: &TypeReference<Type>) -> bool {
    match (l, r) {
        (TypeReference::Named(_), TypeReference::Named(_)) => true,
        (TypeReference::NonNull(l), TypeReference::NonNull(r))
        | (TypeReference::List(l), TypeReference::List(r)) => {
            has_same_type_reference_wrapping(l, r)
        }
        _ => false,
    }
}

impl<'s> Field<'s> {
    fn get_response_key(&self, schema: &SDLSchema) -> StringKey {
        match self {
            Field::LinkedField(f) => f.alias_or_name(schema),
            Field::ScalarField(f) => f.alias_or_name(schema),
        }
    }

    fn get_field_definition(&self, schema: &'s SDLSchema) -> &'s schema::definitions::Field {
        match self {
            Field::LinkedField(f) => schema.field(f.definition.item),
            Field::ScalarField(f) => schema.field(f.definition.item),
        }
    }

    fn loc(&self) -> Location {
        match self {
            Field::LinkedField(f) => f.definition.location,
            Field::ScalarField(f) => f.definition.location,
        }
    }

    fn pointer_address(&self) -> PointerAddress {
        match self {
            Field::LinkedField(f) => PointerAddress::new(&f.definition),
            Field::ScalarField(f) => PointerAddress::new(&f.definition),
        }
    }
}

mod equivalent {
    use graphql_ir::Argument;
    use graphql_ir::Selection;
    use graphql_ir::Value;

    use super::Field;

    const MAX_DEPTH: usize = 32;

    pub(super) fn fields(a: &Field<'_>, b: &Field<'_>) -> bool {
        compare(a, b, 0)
    }

    fn compare(a: &Field<'_>, b: &Field<'_>, depth: usize) -> bool {
        if depth > MAX_DEPTH {
            return false;
        }
        match (a, b) {
            (Field::ScalarField(a), Field::ScalarField(b)) => {
                a.definition.item == b.definition.item
                    && a.alias.map(|x| x.item) == b.alias.map(|x| x.item)
                    && a.directives.is_empty()
                    && b.directives.is_empty()
                    && arguments(&a.arguments, &b.arguments, depth + 1)
            }
            (Field::LinkedField(a), Field::LinkedField(b)) => {
                a.definition.item == b.definition.item
                    && a.alias.map(|x| x.item) == b.alias.map(|x| x.item)
                    && a.directives.is_empty()
                    && b.directives.is_empty()
                    && arguments(&a.arguments, &b.arguments, depth + 1)
                    && a.selections.len() == b.selections.len()
                    && a.selections
                        .iter()
                        .zip(&b.selections)
                        .all(|(a, b)| match (a, b) {
                            (Selection::ScalarField(a), Selection::ScalarField(b)) => {
                                compare(&Field::ScalarField(a), &Field::ScalarField(b), depth + 1)
                            }
                            (Selection::LinkedField(a), Selection::LinkedField(b)) => {
                                compare(&Field::LinkedField(a), &Field::LinkedField(b), depth + 1)
                            }
                            _ => false,
                        })
            }
            _ => false,
        }
    }

    fn arguments(a: &[Argument], b: &[Argument], depth: usize) -> bool {
        depth <= MAX_DEPTH
            && a.len() == b.len()
            && a.iter().zip(b).all(|(a, b)| {
                a.name.item == b.name.item && value(&a.value.item, &b.value.item, depth + 1)
            })
    }

    fn value(a: &Value, b: &Value, depth: usize) -> bool {
        if depth > MAX_DEPTH {
            return false;
        }
        match (a, b) {
            (Value::Constant(a), Value::Constant(b)) => a == b,
            (Value::Variable(a), Value::Variable(b)) => a.name.item == b.name.item,
            (Value::List(a), Value::List(b)) => {
                a.len() == b.len() && a.iter().zip(b).all(|(a, b)| value(a, b, depth + 1))
            }
            (Value::Object(a), Value::Object(b)) => arguments(a, b, depth + 1),
            _ => false,
        }
    }
}

mod ignoring_type_and_location {
    use graphql_ir::Argument;
    use graphql_ir::Value;
    use graphql_ir::node_identifier::LocationAgnosticBehavior;
    use graphql_ir::node_identifier::LocationAgnosticPartialEq;

    /// Verify that two sets of arguments are equivalent - same argument names
    /// and values. Notably, this ignores the types of arguments and values,
    /// which may not always be inferred identically.
    pub fn arguments_equals<B: LocationAgnosticBehavior>(a: &[Argument], b: &[Argument]) -> bool {
        order_agnostic_slice_equals(a, b, |a, b| {
            a.name.item.0.location_agnostic_eq::<B>(&b.name.item.0)
                && value_equals::<B>(&a.value.item, &b.value.item)
        })
    }

    fn value_equals<B: LocationAgnosticBehavior>(a: &Value, b: &Value) -> bool {
        match (a, b) {
            (Value::Constant(a), Value::Constant(b)) => a.location_agnostic_eq::<B>(b),
            (Value::Variable(a), Value::Variable(b)) => {
                a.name.item.0.location_agnostic_eq::<B>(&b.name.item.0)
            }
            (Value::List(a), Value::List(b)) => slice_equals(a, b, value_equals::<B>),
            (Value::Object(a), Value::Object(b)) => arguments_equals::<B>(a, b),
            _ => false,
        }
    }

    fn order_agnostic_slice_equals<T, F>(a: &[T], b: &[T], eq: F) -> bool
    where
        F: Fn(&T, &T) -> bool,
    {
        if a.len() != b.len() {
            false
        } else {
            let len = a.len();
            let mut matched = vec![false; len];
            for l in a {
                for i in 0..len {
                    if !matched[i] && eq(l, &b[i]) {
                        matched[i] = true;
                        break;
                    }
                }
            }
            matched.into_iter().all(|v| v)
        }
    }

    fn slice_equals<T, F>(a: &[T], b: &[T], eq: F) -> bool
    where
        F: Fn(&T, &T) -> bool,
    {
        a.len() == b.len() && a.iter().zip(b).all(|(a, b)| eq(a, b))
    }
}

#[derive(
    Clone,
    Debug,
    Error,
    Eq,
    PartialEq,
    Ord,
    PartialOrd,
    Hash,
    serde::Serialize
)]
#[serde(tag = "type")]
enum ValidationMessage {
    #[error(
        "Field '{response_key}' is ambiguous because it references two different fields: '{l_name}' and '{r_name}'"
    )]
    AmbiguousFieldAlias {
        response_key: StringKey,
        l_name: StringKey,
        r_name: StringKey,
    },

    #[error(
        "Field '{response_key}' is ambiguous because it references fields with different types: '{l_name}' with type '{l_type_string}' and '{r_name}' with type '{r_type_string}'"
    )]
    AmbiguousFieldType {
        response_key: StringKey,
        l_name: StringKey,
        l_type_string: String,
        r_name: StringKey,
        r_type_string: String,
    },

    #[error(
        "Expected all fields on the same parent with the name or alias `{field_name}` to have the same argument values after applying fragment arguments. This field has the applied argument values: {arguments_a}. \
        If the same field appears with different arguments, use an alias to distinguish them, e.g. `myAlias: {field_name}(...)`."
    )]
    InvalidSameFieldWithDifferentArguments {
        field_name: StringKey,
        arguments_a: String,
    },

    #[error(
        "Field '{response_key}' is marked with @stream in one place, and not marked in another place. Please use an alias to distinguish the two fields."
    )]
    StreamConflictOnlyUsedInOnePlace { response_key: StringKey },

    #[error(
        "Field '{response_key}' is marked with @stream in multiple places. Please use an alias to distinguish them."
    )]
    StreamConflictUsedInMultiplePlaces { response_key: StringKey },

    #[error(
        "Field '{response_key}' is marked with @match in multiple places. Please use an alias to distinguish them."
    )]
    MatchConflictUsedInMultiplePlaces { response_key: StringKey },
}

#[cfg(test)]
mod deduplication_tests {
    use common::DirectiveName;
    use common::SourceLocationKey;
    use graphql_syntax::parse_executable;
    use relay_test_schema::TEST_SCHEMA;

    use super::*;

    struct TestBehavior;
    impl LocationAgnosticBehavior for TestBehavior {
        fn should_skip_in_node_identifier(_name: DirectiveName) -> bool {
            false
        }
        fn hash_for_name_only(_name: DirectiveName) -> bool {
            false
        }
    }

    fn program(source: &str) -> Program {
        let ast = parse_executable(source, SourceLocationKey::standalone("test.graphql")).unwrap();
        let schema = Arc::clone(&TEST_SCHEMA);
        let ir = graphql_ir::build(&schema, &ast.definitions).unwrap();
        Program::from_definitions(schema, ir)
    }

    fn repeated(last: &str) -> String {
        let mut source = String::new();
        let mut spreads = String::new();
        for i in 0..12 {
            source.push_str(&format!(
                "fragment F{i}_user on User {{ name friends(first: 2) {{ edges {{ node {{ id }} }} }} }}\n"
            ));
            spreads.push_str(&format!("...F{i}_user "));
        }
        source.push_str(&format!("query Q {{ me {{ {spreads} {last} }} }}"));
        source
    }

    #[test]
    fn repeated_fields_keep_one_representative() {
        let p = program(&repeated(""));
        let config = ProjectConfig::default();
        let optimized = ValidateSelectionConflict::<TestBehavior>::new(&p, &config, true, true);
        let original = ValidateSelectionConflict::<TestBehavior>::new(&p, &config, true, false);
        let operation = &p.operations[0];
        let Selection::LinkedField(me) = &operation.selections[0] else {
            panic!("expected linked field");
        };
        let fast = optimized.validate_selections(&me.selections).unwrap();
        let slow = original.validate_selections(&me.selections).unwrap();
        assert_eq!(fast.len(), 2);
        for fields in fast.values() {
            assert_eq!(fields.len(), 1);
        }
        for fields in slow.values() {
            assert_eq!(fields.len(), 12);
        }
        assert!(validate_selection_conflict::<TestBehavior>(&p, &config, true).is_ok());
    }

    #[test]
    fn different_subselections_are_not_deduplicated() {
        let p = program(
            "query Q { me {
                ... on User { friends(first: 2) { count: __typename } }
                ... on User { friends(first: 2) { pageInfo { hasNextPage } } }
                ... on User { friends(first: 3) { pageInfo { hasNextPage } } }
            } }",
        );
        // The conflicting third selection must still be reported.
        let config = ProjectConfig::default();
        assert!(validate_selection_conflict::<TestBehavior>(&p, &config, true).is_err());

        let p = program(
            "query Q { me {
                friends(first: 2) { edges { cursor } }
                friends(first: 2) { pageInfo { hasNextPage } }
                friends(first: 2) { edges { cursor } }
            } }",
        );
        let optimized = ValidateSelectionConflict::<TestBehavior>::new(&p, &config, true, true);
        let Selection::LinkedField(me) = &p.operations[0].selections[0] else {
            panic!("expected linked field");
        };
        let fields = optimized.validate_selections(&me.selections).unwrap();
        assert_eq!(fields.values().next().unwrap().len(), 2);
    }

    #[test]
    fn conflicts_preserve_original_diagnostics() {
        for last in [
            "friends(first: 3) { edges { cursor } }",
            "name: lastName",
            "friends(first: 2) { edges { node { id: name } } }",
        ] {
            let p = program(&repeated(last));
            let config = ProjectConfig::default();
            for further_optimization in [false, true] {
                let expected = ValidateSelectionConflict::<TestBehavior>::new(
                    &p,
                    &config,
                    further_optimization,
                    false,
                )
                .validate_program(&p)
                .unwrap_err();
                let actual =
                    validate_selection_conflict::<TestBehavior>(&p, &config, further_optimization)
                        .unwrap_err();
                assert_eq!(format!("{actual:?}"), format!("{expected:?}"));
            }
        }
    }
}
