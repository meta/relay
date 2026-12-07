/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

//! Instances of a Relay RSC field's root fragment, one per argument set.
//!
//! A server operation reads an RSC field's root fragment under the parent
//! record, with the arguments the selection binds, and normalizes it with the
//! root fragment's split operation. Two selections of one field with
//! different arguments on one parent would ask for one response key with
//! different arguments, which is invalid GraphQL, and would share one
//! normalization. So a root fragment whose selections read its own arguments
//! is read through an instance for each argument set: a copy whose selections
//! that read those arguments are aliased with the instance's suffix, with its
//! own split operation. A fragment that the root fragment spreads with an
//! argument that reads the root fragment's arguments is copied into the
//! instance the same way, with the fields that read those arguments aliased.
//! Storage keys do not change, so the root fragment's Reader, the `rsc` handle
//! and the runtime are unaffected.

use std::hash::Hasher;
use std::sync::Arc;

use common::NamedItem;
use common::WithLocation;
use fnv::FnvHasher;
use graphql_ir::Argument;
use graphql_ir::ConditionValue;
use graphql_ir::Directive;
use graphql_ir::Field;
use graphql_ir::FragmentDefinition;
use graphql_ir::FragmentDefinitionName;
use graphql_ir::FragmentSpread;
use graphql_ir::InlineFragment;
use graphql_ir::OperationDefinitionName;
use graphql_ir::Program;
use graphql_ir::ProvidedVariableMetadata;
use graphql_ir::Selection;
use graphql_ir::Value;
use graphql_ir::VariableName;
use graphql_ir::associated_data_impl;
use graphql_text_printer::PrinterOptions;
use graphql_text_printer::print_arguments;
use intern::string_key::Intern;
use intern::string_key::StringKey;
use rustc_hash::FxHashMap;
use rustc_hash::FxHashSet;
use schema::SDLSchema;
use schema::Schema;

use crate::RscSeamMetadata;
use crate::get_normalization_operation_name;
use crate::get_resolver_fragment_dependency_name;
use crate::remove_directive;
use crate::rsc_resolver_fields::is_rsc_seam_field;

/// Marks an instance of root fragment `root`, or a copy of a fragment the
/// instance spreads: it is read only through the RSC fields that bind its
/// argument set, so it has no Reader artifact.
#[derive(Clone, Debug, Eq, Hash, PartialEq)]
pub struct RscRootFragmentInstance {
    pub root: FragmentDefinitionName,
}
associated_data_impl!(RscRootFragmentInstance);

/// Whether `fragment`, a root fragment, is read through instances: some of
/// its selections read its own (not provided) arguments, and each such
/// selection can be aliased, or is a spread of a fragment whose selections
/// that read them can be (including an RSC field's root fragment). A root
/// fragment that reads them in a spread's directive cannot be, and is read as
/// itself.
pub(crate) fn has_instances(program: &Program, fragment: &FragmentDefinition) -> bool {
    let locals = local_variables(fragment);
    let mut aliased = false;
    !locals.is_empty() && classify(program, &fragment.selections, &locals, &mut aliased) && aliased
}

/// The instance of `root` for the arguments a selection binds.
pub(crate) fn instance_name(
    schema: &SDLSchema,
    root: FragmentDefinitionName,
    arguments: &[Argument],
) -> (FragmentDefinitionName, StringKey) {
    let mut arguments = arguments.to_vec();
    arguments.sort_by_key(|argument| argument.name.item);
    let mut hasher = FnvHasher::default();
    hasher.write(root.0.to_string().as_bytes());
    hasher.write_u8(0);
    hasher.write(
        print_arguments(
            schema,
            &arguments,
            PrinterOptions {
                compact: true,
                ..Default::default()
            },
        )
        .as_bytes(),
    );
    let suffix = format!("rsc{:08x}", hasher.finish() as u32).intern();
    (
        FragmentDefinitionName(format!("{root}_{suffix}").intern()),
        suffix,
    )
}

/// The instance `name` of `root` (as RSC lowering transformed it, in
/// `program`), and the copies of the fragments it spreads with its arguments,
/// each with the root fragment it is a copy of if it needs a split operation:
/// an RSC field's root fragment.
pub(crate) fn build_instance(
    program: &Program,
    root: &FragmentDefinition,
    name: FragmentDefinitionName,
    suffix: StringKey,
) -> (
    FragmentDefinition,
    Vec<(FragmentDefinition, Option<FragmentDefinitionName>)>,
) {
    let mut builder = InstanceBuilder {
        program,
        root: root.name.item,
        suffix,
        names: FxHashMap::default(),
        copies: Vec::new(),
    };
    let instance = builder.copy(root, name, &local_variables(root));
    (instance, builder.copies)
}

/// `program` without root fragment instances, which have no Reader or type
/// artifacts: nothing but a server operation's normalization and text reads
/// them.
pub fn remove_rsc_root_fragment_instances(program: &Program) -> Program {
    if !program
        .fragments()
        .any(|fragment| RscRootFragmentInstance::find(&fragment.directives).is_some())
    {
        return program.clone();
    }
    let mut next = program.clone();
    next.fragments
        .retain(|_, fragment| RscRootFragmentInstance::find(&fragment.directives).is_none());
    next
}

fn local_variables(fragment: &FragmentDefinition) -> FxHashSet<VariableName> {
    fragment
        .variable_definitions
        .iter()
        .filter(|definition| ProvidedVariableMetadata::find(&definition.directives).is_none())
        .map(|definition| definition.name.item)
        .collect()
}

/// False if a selection that reads a local variable cannot be aliased;
/// `aliased` records whether one can.
fn classify(
    program: &Program,
    selections: &[Selection],
    locals: &FxHashSet<VariableName>,
    aliased: &mut bool,
) -> bool {
    selections.iter().all(|selection| match selection {
        Selection::InlineFragment(fragment) => {
            classify(program, &fragment.selections, locals, aliased)
        }
        Selection::Condition(condition) => {
            classify(program, &condition.selections, locals, aliased)
        }
        Selection::FragmentSpread(spread) => {
            !reads_locals(selection, locals)
                || spread_target(program, spread, locals).is_some_and(|(target, target_locals)| {
                    classify(program, &target.selections, &target_locals, aliased)
                })
        }
        Selection::ScalarField(field)
            if is_rsc_seam_field(program, program.schema.field(field.definition.item)) =>
        {
            // Its root fragment, with the root fragment variables the field's
            // arguments bind to values that read `locals`.
            !reads_locals(selection, locals)
                || (!field
                    .directives
                    .iter()
                    .any(|directive| arguments_read_locals(&directive.arguments, locals))
                    && get_resolver_fragment_dependency_name(
                        program.schema.field(field.definition.item),
                    )
                    .and_then(|name| program.fragment(name))
                    .is_some_and(|target| {
                        let target_locals = field
                            .arguments
                            .iter()
                            .filter(|argument| value_reads_locals(&argument.value.item, locals))
                            .map(|argument| VariableName(argument.name.item.0))
                            .filter(|name| target.variable_definitions.named(*name).is_some())
                            .collect();
                        classify(program, &target.selections, &target_locals, aliased)
                    }))
        }
        Selection::ScalarField(_) | Selection::LinkedField(_) => {
            *aliased |= reads_locals(selection, locals);
            true
        }
    })
}

/// The fragment `spread` spreads, and the variables of it that the spread
/// binds to values that read `locals`, unless a directive of the spread reads
/// `locals`. A client fragment the spread hands off is copied too: the server
/// operation normalizes the copy, while the hand-off still names the client
/// fragment and its normalization, which read storage keys.
fn spread_target<'program>(
    program: &'program Program,
    spread: &FragmentSpread,
    locals: &FxHashSet<VariableName>,
) -> Option<(&'program FragmentDefinition, FxHashSet<VariableName>)> {
    if spread
        .directives
        .iter()
        .any(|directive| arguments_read_locals(&directive.arguments, locals))
    {
        return None;
    }
    let target = program.fragment(spread.fragment.item)?;
    let target_locals = spread
        .arguments
        .iter()
        .filter(|argument| value_reads_locals(&argument.value.item, locals))
        .map(|argument| VariableName(argument.name.item.0))
        .collect();
    Some((target, target_locals))
}

struct InstanceBuilder<'program> {
    program: &'program Program,
    root: FragmentDefinitionName,
    suffix: StringKey,
    /// The copy of each fragment for the set of its variables it aliases.
    names: FxHashMap<(FragmentDefinitionName, Vec<VariableName>), FragmentDefinitionName>,
    copies: Vec<(FragmentDefinition, Option<FragmentDefinitionName>)>,
}

impl InstanceBuilder<'_> {
    /// `fragment` as `name`, with its selections that read `locals` aliased.
    fn copy(
        &mut self,
        fragment: &FragmentDefinition,
        name: FragmentDefinitionName,
        locals: &FxHashSet<VariableName>,
    ) -> FragmentDefinition {
        let mut directives = fragment.directives.clone();
        directives.push(RscRootFragmentInstance { root: self.root }.into());
        FragmentDefinition {
            name: WithLocation::new(fragment.name.location, name),
            directives,
            selections: self.alias_selections(&fragment.selections, locals),
            ..fragment.clone()
        }
    }

    /// The name of the copy of `target` that aliases its selections that
    /// read `locals`, built on first use.
    fn copy_name(
        &mut self,
        target: &FragmentDefinition,
        locals: FxHashSet<VariableName>,
    ) -> FragmentDefinitionName {
        let mut key: Vec<_> = locals.iter().copied().collect();
        key.sort();
        let key = (target.name.item, key);
        if let Some(name) = self.names.get(&key) {
            return *name;
        }
        let base = format!("{}_{}", target.name.item, self.suffix);
        let name = FragmentDefinitionName(
            match self
                .names
                .keys()
                .filter(|(fragment, _)| *fragment == key.0)
                .count()
            {
                0 => base,
                taken => format!("{base}_{taken}"),
            }
            .intern(),
        );
        self.names.insert(key, name);
        let copy = self.copy(target, name, &locals);
        self.copies.push((copy, None));
        name
    }

    fn alias_selections(
        &mut self,
        selections: &[Selection],
        locals: &FxHashSet<VariableName>,
    ) -> Vec<Selection> {
        let schema = &self.program.schema;
        let suffix = self.suffix;
        let alias = |field: &dyn Field| {
            Some(WithLocation::new(
                field.alias_or_name_location(),
                format!("{}_{suffix}", field.alias_or_name(schema)).intern(),
            ))
        };
        selections
            .iter()
            .map(|selection| match selection {
                Selection::InlineFragment(fragment) => {
                    Selection::InlineFragment(Arc::new(InlineFragment {
                        selections: self.alias_selections(&fragment.selections, locals),
                        ..fragment.as_ref().clone()
                    }))
                }
                Selection::Condition(condition) => {
                    let mut next = condition.as_ref().clone();
                    next.selections = self.alias_selections(&condition.selections, locals);
                    Selection::Condition(Arc::new(next))
                }
                Selection::ScalarField(field) if reads_locals(selection, locals) => {
                    let mut next = field.as_ref().clone();
                    next.alias = alias(field.as_ref());
                    Selection::ScalarField(Arc::new(next))
                }
                Selection::LinkedField(field) if reads_locals(selection, locals) => {
                    let mut next = field.as_ref().clone();
                    next.alias = alias(field.as_ref());
                    Selection::LinkedField(Arc::new(next))
                }
                Selection::FragmentSpread(spread) if reads_locals(selection, locals) => {
                    match spread_target(self.program, spread, locals) {
                        Some((target, target_locals)) => {
                            let name = self.copy_name(target, target_locals);
                            let Some(seam) = RscSeamMetadata::find(&spread.directives) else {
                                return Selection::FragmentSpread(Arc::new(FragmentSpread {
                                    fragment: WithLocation::new(spread.fragment.location, name),
                                    ..spread.as_ref().clone()
                                }));
                            };
                            // An RSC field reads the copy of its root fragment
                            // as an instance, with the copy's split operation.
                            if let Some((_, root)) = self
                                .copies
                                .iter_mut()
                                .find(|(copy, _)| copy.name.item == name)
                            {
                                *root = Some(target.name.item);
                            }
                            let mut seam = seam.clone();
                            seam.instance_fragment = Some(name);
                            seam.normalization_operation = OperationDefinitionName(
                                get_normalization_operation_name(name.0).intern(),
                            );
                            let mut directives = remove_directive(
                                &spread.directives,
                                RscSeamMetadata::directive_name(),
                            );
                            directives.push(seam.into());
                            Selection::FragmentSpread(Arc::new(FragmentSpread {
                                directives,
                                ..spread.as_ref().clone()
                            }))
                        }
                        None => selection.clone(),
                    }
                }
                _ => selection.clone(),
            })
            .collect()
    }
}

fn arguments_read_locals(arguments: &[Argument], locals: &FxHashSet<VariableName>) -> bool {
    arguments
        .iter()
        .any(|argument| value_reads_locals(&argument.value.item, locals))
}

fn reads_locals(selection: &Selection, locals: &FxHashSet<VariableName>) -> bool {
    let in_arguments = |arguments: &[Argument]| arguments_read_locals(arguments, locals);
    let in_directives = |directives: &[Directive]| {
        directives
            .iter()
            .any(|directive| in_arguments(&directive.arguments))
    };
    let in_selections = |selections: &[Selection]| {
        selections
            .iter()
            .any(|selection| reads_locals(selection, locals))
    };
    match selection {
        Selection::ScalarField(field) => {
            in_arguments(&field.arguments) || in_directives(&field.directives)
        }
        Selection::LinkedField(field) => {
            in_arguments(&field.arguments)
                || in_directives(&field.directives)
                || in_selections(&field.selections)
        }
        Selection::InlineFragment(fragment) => {
            in_directives(&fragment.directives) || in_selections(&fragment.selections)
        }
        Selection::Condition(condition) => {
            matches!(&condition.value, ConditionValue::Variable(variable) if locals.contains(&variable.name.item))
                || in_selections(&condition.selections)
        }
        Selection::FragmentSpread(spread) => {
            in_arguments(&spread.arguments) || in_directives(&spread.directives)
        }
    }
}

fn value_reads_locals(value: &Value, locals: &FxHashSet<VariableName>) -> bool {
    match value {
        Value::Variable(variable) => locals.contains(&variable.name.item),
        Value::List(items) => items.iter().any(|item| value_reads_locals(item, locals)),
        Value::Object(fields) => fields
            .iter()
            .any(|field| value_reads_locals(&field.value.item, locals)),
        Value::Constant(_) => false,
    }
}
