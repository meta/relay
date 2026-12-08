/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

use std::sync::Arc;

use common::Diagnostic;
use common::DiagnosticsResult;
use common::FeatureFlag;
use common::Location;
use common::NamedItem;
use common::WithLocation;
use graphql_ir::Condition;
use graphql_ir::ExecutableDefinitionName;
use graphql_ir::Field;
use graphql_ir::FragmentDefinition;
use graphql_ir::FragmentDefinitionName;
use graphql_ir::FragmentDefinitionNameMap;
use graphql_ir::FragmentDefinitionNameSet;
use graphql_ir::FragmentSpread;
use graphql_ir::InlineFragment;
use graphql_ir::LinkedField;
use graphql_ir::OperationDefinition;
use graphql_ir::OperationDefinitionName;
use graphql_ir::Program;
use graphql_ir::Selection;
use graphql_ir::Transformed;
use graphql_ir::Transformer;
use graphql_ir::VariableName;
use graphql_ir::associated_data_impl;
use graphql_syntax::OperationKind;
use intern::string_key::Intern;
use intern::string_key::StringKey;
use rustc_hash::FxHashMap;
use rustc_hash::FxHashSet;
use schema::SDLSchema;
use schema::Schema;
use thiserror::Error;

use crate::INLINE_DIRECTIVE_NAME;
use crate::NO_INLINE_DIRECTIVE_NAME;
use crate::RelayDirective;
use crate::SERVER_DIRECTIVE;
use crate::SplitOperationMetadata;
use crate::UPDATABLE_DIRECTIVE;
use crate::apply_fragment_arguments::format_local_variable;
use crate::no_inline::attach_no_inline_directives_to_fragments;
use crate::util::get_normalization_operation_name;
use crate::util::pass_through_fragment_variables;
use crate::util::sort_diagnostics_by_source;

/// Identifies the generated normalization artifact for a client fragment
/// crossing a server-owned fragment boundary.
#[derive(Clone, Debug, Eq, Hash, PartialEq)]
pub struct ClientComponentBoundaryMetadata {
    /// The Reader fragment exposed to the client.
    pub fragment: FragmentDefinitionName,
    /// The generated normalization operation imported by the boundary.
    pub normalization_operation: OperationDefinitionName,
    /// The source location used to place the generated fragment artifacts.
    pub fragment_location: Location,
}
associated_data_impl!(ClientComponentBoundaryMetadata);

pub(crate) fn infer_client_component_boundaries(
    program: &Program,
    no_inline: &FeatureFlag,
    base_fragment_names: &FragmentDefinitionNameSet,
) -> DiagnosticsResult<Program> {
    if !program
        .operations()
        .any(|operation| operation.directives.named(*SERVER_DIRECTIVE).is_some())
        && !program
            .fragments()
            .any(|fragment| fragment.directives.named(*SERVER_DIRECTIVE).is_some())
    {
        return Ok(program.clone());
    }

    let mut transform =
        ClientComponentBoundaryTransform::new(program, no_inline, base_fragment_names);
    let mut next_program = transform
        .transform_program(program)
        .replace_or_else(|| program.clone());

    if !transform.no_inline_fragments.is_empty() {
        attach_no_inline_directives_to_fragments(
            &mut transform.no_inline_fragments,
            &mut next_program,
        );
    }

    let mut split_operations: Vec<_> = transform.split_operations.drain().collect();
    split_operations.sort_unstable_by_key(|(fragment_name, _)| *fragment_name);
    // Where each operation is defined: `Program::operation` scans every
    // operation. As with it, the first operation with a name wins.
    let mut locations: FxHashMap<OperationDefinitionName, Location> = FxHashMap::default();
    for operation in next_program.operations() {
        locations
            .entry(operation.name.item)
            .or_insert(operation.name.location);
    }
    for (_, (metadata, mut operation)) in split_operations {
        operation.directives.push(metadata.into());
        if let Some(previous) = locations.get(&operation.name.item) {
            transform.errors.push(Diagnostic::error(
                ValidationMessage::DuplicateSplitOperation {
                    operation_name: operation.name.item,
                },
                *previous,
            ));
        } else {
            locations.insert(operation.name.item, operation.name.location);
            next_program.insert_operation(Arc::new(operation));
        }
    }

    if transform.errors.is_empty() {
        Ok(next_program)
    } else {
        sort_diagnostics_by_source(&mut transform.errors);
        Err(transform.errors)
    }
}

struct ClientComponentBoundaryTransform<'program, 'flag> {
    program: &'program Program,
    no_inline: &'flag FeatureFlag,
    base_fragment_names: &'program FragmentDefinitionNameSet,
    document_name: Option<ExecutableDefinitionName>,
    document_is_server: bool,
    list_position: ListPosition,
    // The response keys that the reader merges from several selections at
    // the current level, or `None` inside a field merged from several.
    repeated_keys: Option<FxHashSet<StringKey>>,
    split_operations: FragmentDefinitionNameMap<(SplitOperationMetadata, OperationDefinition)>,
    no_inline_fragments: FragmentDefinitionNameMap<Vec<ExecutableDefinitionName>>,
    errors: Vec<Diagnostic>,
}

impl<'program, 'flag> ClientComponentBoundaryTransform<'program, 'flag> {
    fn new(
        program: &'program Program,
        no_inline: &'flag FeatureFlag,
        base_fragment_names: &'program FragmentDefinitionNameSet,
    ) -> Self {
        Self {
            program,
            no_inline,
            base_fragment_names,
            document_name: None,
            document_is_server: false,
            list_position: ListPosition::NotInList,
            repeated_keys: Some(Default::default()),
            split_operations: Default::default(),
            no_inline_fragments: Default::default(),
            errors: Vec::new(),
        }
    }

    fn open_client_boundary(&mut self, spread: &FragmentSpread) -> Transformed<Selection> {
        let boundary = self.ensure_split_operation(spread);
        let mut directives = spread.directives.clone();
        directives.push(boundary.into());
        Transformed::Replace(Selection::FragmentSpread(Arc::new(FragmentSpread {
            directives,
            ..spread.clone()
        })))
    }

    fn ensure_split_operation(
        &mut self,
        spread: &FragmentSpread,
    ) -> ClientComponentBoundaryMetadata {
        let fragment = self
            .program
            .fragment(spread.fragment.item)
            .expect("A validated fragment spread should have a definition.");
        let normalization_operation = OperationDefinitionName(
            get_normalization_operation_name(fragment.name.item.0).intern(),
        );
        let document_name = self
            .document_name
            .expect("A fragment spread is always transformed inside a document.");

        if self.no_inline.is_enabled_for(fragment.name.item.0)
            || fragment
                .directives
                .named(*NO_INLINE_DIRECTIVE_NAME)
                .is_some()
        {
            self.no_inline_fragments
                .entry(fragment.name.item)
                .or_default()
                .push(document_name);
        } else {
            let (metadata, _) = self
                .split_operations
                .entry(fragment.name.item)
                .or_insert_with(|| {
                    let mut parent_documents = FxHashSet::default();
                    parent_documents.insert(document_name);
                    // The fragment's variables are renamed as in `@no_inline`
                    // split operations, so they cannot shadow an operation
                    // variable read by a fragment spread inside it.
                    let (variable_definitions, arguments) =
                        pass_through_fragment_variables(fragment, |name| {
                            VariableName(format_local_variable(fragment.name.item, name.0))
                        });
                    (
                        SplitOperationMetadata {
                            derived_from: Some(fragment.name.item),
                            location: fragment.name.location,
                            parent_documents,
                            raw_response_type_generation_mode: None,
                        },
                        OperationDefinition {
                            name: WithLocation::new(
                                fragment.name.location,
                                normalization_operation,
                            ),
                            type_: fragment.type_condition,
                            kind: OperationKind::Query,
                            variable_definitions,
                            directives: Vec::new(),
                            selections: vec![Selection::FragmentSpread(Arc::new(FragmentSpread {
                                fragment: fragment.name,
                                arguments,
                                directives: Vec::new(),
                                signature: Some(fragment.as_ref().into()),
                            }))],
                        },
                    )
                });
            metadata.parent_documents.insert(document_name);
        }

        ClientComponentBoundaryMetadata {
            fragment: fragment.name.item,
            normalization_operation,
            fragment_location: fragment.name.location,
        }
    }

    fn document_name_key(&self) -> StringKey {
        match self
            .document_name
            .expect("A fragment spread is always transformed inside a document.")
        {
            ExecutableDefinitionName::OperationDefinitionName(name) => name.0,
            ExecutableDefinitionName::FragmentDefinitionName(name) => name.0,
        }
    }
}

impl Transformer<'_> for ClientComponentBoundaryTransform<'_, '_> {
    const NAME: &'static str = "ClientComponentBoundaryTransform";
    const VISIT_ARGUMENTS: bool = false;
    const VISIT_DIRECTIVES: bool = false;

    fn transform_operation(
        &mut self,
        operation: &OperationDefinition,
    ) -> Transformed<OperationDefinition> {
        self.document_name = Some(operation.name.item.into());
        self.document_is_server = operation.directives.named(*SERVER_DIRECTIVE).is_some();
        self.list_position = ListPosition::NotInList;
        self.repeated_keys = Some(repeated_response_keys(
            &self.program.schema,
            &operation.selections,
        ));
        self.default_transform_operation(operation)
    }

    fn transform_fragment(
        &mut self,
        fragment: &FragmentDefinition,
    ) -> Transformed<FragmentDefinition> {
        self.document_name = Some(fragment.name.item.into());
        self.document_is_server = fragment.directives.named(*SERVER_DIRECTIVE).is_some();
        self.list_position = ListPosition::NotInList;
        self.repeated_keys = Some(repeated_response_keys(
            &self.program.schema,
            &fragment.selections,
        ));
        self.default_transform_fragment(fragment)
    }

    fn transform_linked_field(&mut self, field: &LinkedField) -> Transformed<Selection> {
        let schema = &self.program.schema;
        // A field the reader merges from several selections (or nested in
        // one) gets its children from all of them.
        let merged = self
            .repeated_keys
            .as_ref()
            .is_none_or(|keys| keys.contains(&field.alias_or_name(schema)));
        let list_position = if !schema.field(field.definition.item).type_.is_list() {
            ListPosition::NotInList
        } else if field.selections.len() == 1 && !merged {
            ListPosition::OnlySelection
        } else {
            ListPosition::NotOnlySelection
        };
        let repeated_keys = (!merged).then(|| repeated_response_keys(schema, &field.selections));
        let previous_position = std::mem::replace(&mut self.list_position, list_position);
        let previous_keys = std::mem::replace(&mut self.repeated_keys, repeated_keys);
        let transformed = self.default_transform_linked_field(field);
        self.list_position = previous_position;
        self.repeated_keys = previous_keys;
        transformed
    }

    fn transform_inline_fragment(&mut self, fragment: &InlineFragment) -> Transformed<Selection> {
        let previous = self.list_position;
        if previous == ListPosition::OnlySelection {
            self.list_position = ListPosition::NotOnlySelection;
        }
        let transformed = self.default_transform_inline_fragment(fragment);
        self.list_position = previous;
        transformed
    }

    fn transform_condition(&mut self, condition: &Condition) -> Transformed<Selection> {
        let previous = self.list_position;
        if previous == ListPosition::OnlySelection {
            self.list_position = ListPosition::NotOnlySelection;
        }
        let transformed = self.default_transform_condition(condition);
        self.list_position = previous;
        transformed
    }

    fn transform_fragment_spread(&mut self, spread: &FragmentSpread) -> Transformed<Selection> {
        let Some(target) = self.program.fragment(spread.fragment.item) else {
            return Transformed::Keep;
        };
        let target_is_server = target.directives.named(*SERVER_DIRECTIVE).is_some();

        if target_is_server && !self.document_is_server {
            self.errors.push(Diagnostic::error(
                ValidationMessage::ClientDocumentSpreadsServerFragment {
                    document_name: self.document_name_key(),
                    fragment_name: target.name.item,
                },
                spread.fragment.location,
            ));
            return Transformed::Keep;
        }

        if target_is_server || !self.document_is_server {
            return Transformed::Keep;
        }

        // `@inline` data is read by the code that holds the parent reference
        // (`readInlineData`), here the server, so the spread stays inside the
        // server-owned document instead of becoming a client hand-off.
        if target.directives.named(*INLINE_DIRECTIVE_NAME).is_some() {
            if let Some(client_spread) = find_inline_client_fragment_spread(
                self.program,
                &target.selections,
                &mut FxHashSet::default(),
            ) {
                self.errors.push(
                    Diagnostic::error(
                        ValidationMessage::InlineFragmentSpreadsClientFragment {
                            server_document_name: self.document_name_key(),
                            inline_fragment_name: target.name.item,
                            client_fragment_name: client_spread.fragment.item,
                        },
                        spread.fragment.location,
                    )
                    .annotate(
                        "the client fragment is spread here",
                        client_spread.fragment.location,
                    ),
                );
            }
            return Transformed::Keep;
        }

        if target.directives.named(*UPDATABLE_DIRECTIVE).is_some() {
            self.errors.push(Diagnostic::error(
                ValidationMessage::ClientFragmentHasNoReaderArtifact {
                    fragment_name: target.name.item,
                },
                spread.fragment.location,
            ));
            return Transformed::Keep;
        }

        if self.base_fragment_names.contains(&target.name.item)
            && target.directives.named(*NO_INLINE_DIRECTIVE_NAME).is_none()
        {
            self.errors.push(Diagnostic::error(
                ValidationMessage::BaseClientFragmentHasNoNormalizationArtifact {
                    fragment_name: target.name.item,
                },
                spread.fragment.location,
            ));
            return Transformed::Keep;
        }

        // Relay rejects `@alias` on a plural fragment spread in a list field
        // (`fragment_alias_directive`): there the list's items are the plural
        // fragment's references. They are its only data when the spread is the
        // field's only selection, as an aliased spread's object is.
        let plural =
            RelayDirective::find(&target.directives).is_some_and(|directive| directive.plural);
        match spread.alias() {
            Ok(Some(_)) => self.open_client_boundary(spread),
            Ok(None) if plural && self.list_position == ListPosition::OnlySelection => {
                self.open_client_boundary(spread)
            }
            Ok(None) if plural && self.list_position == ListPosition::NotOnlySelection => {
                self.errors.push(Diagnostic::error(
                    ValidationMessage::PluralClientBoundaryRequiresOwnList {
                        server_document_name: self.document_name_key(),
                        client_fragment_name: target.name.item,
                    },
                    spread.fragment.location,
                ));
                Transformed::Keep
            }
            Ok(None) => {
                self.errors.push(Diagnostic::error(
                    ValidationMessage::ClientBoundaryRequiresAlias {
                        server_document_name: self.document_name_key(),
                        client_fragment_name: target.name.item,
                    },
                    spread.fragment.location,
                ));
                Transformed::Keep
            }
            Err(mut diagnostics) => {
                self.errors.append(&mut diagnostics);
                Transformed::Keep
            }
        }
    }
}

/// The response keys that several of `selections` select, through inline
/// fragments and conditions: the reader merges their data into one value.
fn repeated_response_keys(schema: &SDLSchema, selections: &[Selection]) -> FxHashSet<StringKey> {
    fn visit(
        schema: &SDLSchema,
        selections: &[Selection],
        seen: &mut FxHashSet<StringKey>,
        repeated: &mut FxHashSet<StringKey>,
    ) {
        for selection in selections {
            let key = match selection {
                Selection::LinkedField(field) => field.alias_or_name(schema),
                Selection::ScalarField(field) => field.alias_or_name(schema),
                Selection::InlineFragment(fragment) => {
                    visit(schema, &fragment.selections, seen, repeated);
                    continue;
                }
                Selection::Condition(condition) => {
                    visit(schema, &condition.selections, seen, repeated);
                    continue;
                }
                Selection::FragmentSpread(_) => continue,
            };
            if !seen.insert(key) {
                repeated.insert(key);
            }
        }
    }
    let mut seen = FxHashSet::default();
    let mut repeated = FxHashSet::default();
    visit(schema, selections, &mut seen, &mut repeated);
    repeated
}

/// Where a fragment spread is relative to the list field it is in, if any.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum ListPosition {
    NotInList,
    /// The list field's only selection.
    OnlySelection,
    /// Beside other selections of the list field, inside an inline fragment
    /// or condition in it, or in a list field the reader merges from several
    /// selections.
    NotOnlySelection,
}

/// The first client fragment spread that an `@inline` fragment's selections
/// reach, including through nested `@inline` fragments. A spread of a
/// server-owned fragment is rejected by the `@inline` fragment's own document.
// `visited` stops at `@inline` fragments already searched: a cycle of spreads
// is reported by `apply_fragment_arguments`.
fn find_inline_client_fragment_spread<'program>(
    program: &'program Program,
    selections: &'program [Selection],
    visited: &mut FxHashSet<FragmentDefinitionName>,
) -> Option<&'program FragmentSpread> {
    selections.iter().find_map(|selection| match selection {
        Selection::FragmentSpread(spread) => {
            let fragment = program.fragment(spread.fragment.item)?;
            if fragment.directives.named(*INLINE_DIRECTIVE_NAME).is_some() {
                if !visited.insert(fragment.name.item) {
                    return None;
                }
                find_inline_client_fragment_spread(program, &fragment.selections, visited)
            } else if fragment.directives.named(*SERVER_DIRECTIVE).is_some() {
                None
            } else {
                Some(spread.as_ref())
            }
        }
        Selection::LinkedField(field) => {
            find_inline_client_fragment_spread(program, &field.selections, visited)
        }
        Selection::InlineFragment(fragment) => {
            find_inline_client_fragment_spread(program, &fragment.selections, visited)
        }
        Selection::Condition(condition) => {
            find_inline_client_fragment_spread(program, &condition.selections, visited)
        }
        Selection::ScalarField(_) => None,
    })
}

#[derive(
    Clone,
    Debug,
    Eq,
    Error,
    Hash,
    Ord,
    PartialEq,
    PartialOrd,
    serde::Serialize
)]
#[serde(tag = "type")]
enum ValidationMessage {
    #[error(
        "Client-owned document `{document_name}` cannot spread server-owned fragment `{fragment_name}`; client-rooted Relay RSC is not yet supported by this compiler slice."
    )]
    ClientDocumentSpreadsServerFragment {
        document_name: StringKey,
        fragment_name: FragmentDefinitionName,
    },
    #[error(
        "Server-owned document `{server_document_name}` must use `@alias` when it spreads client fragment `{client_fragment_name}`."
    )]
    ClientBoundaryRequiresAlias {
        server_document_name: StringKey,
        client_fragment_name: FragmentDefinitionName,
    },
    #[error(
        "Server-owned document `{server_document_name}` must spread plural client fragment `{client_fragment_name}` as the only selection of its list field, under a response key that no other selection merges into that field: the list's items are then the fragment's references (Relay does not allow `@alias` on a plural fragment spread in a list). Select the list again for the spread, under a field alias of its own."
    )]
    PluralClientBoundaryRequiresOwnList {
        server_document_name: StringKey,
        client_fragment_name: FragmentDefinitionName,
    },
    #[error(
        "Server-owned document `{server_document_name}` cannot spread `@inline` fragment `{inline_fragment_name}` because it spreads client fragment `{client_fragment_name}`: the server reads `@inline` data, so that client fragment's data would not be handed off to the client. Spread `{client_fragment_name}` with `@alias` directly in the server-owned document instead."
    )]
    InlineFragmentSpreadsClientFragment {
        server_document_name: StringKey,
        inline_fragment_name: FragmentDefinitionName,
        client_fragment_name: FragmentDefinitionName,
    },
    #[error(
        "Client fragment `{fragment_name}` cannot cross a server boundary because it has no standalone Reader artifact."
    )]
    ClientFragmentHasNoReaderArtifact {
        fragment_name: FragmentDefinitionName,
    },
    #[error(
        "Client fragment `{fragment_name}` is provided by a base project and cannot cross a server boundary without a precompiled normalization artifact."
    )]
    BaseClientFragmentHasNoNormalizationArtifact {
        fragment_name: FragmentDefinitionName,
    },
    #[error("Client boundary split operation `{operation_name}` already exists.")]
    DuplicateSplitOperation {
        operation_name: OperationDefinitionName,
    },
}
