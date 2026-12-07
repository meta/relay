/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

use std::sync::Arc;

use common::NamedItem;
use graphql_ir::FragmentDefinition;
use graphql_ir::FragmentDefinitionName;
use graphql_ir::FragmentSpread;
use graphql_ir::InlineFragment;
use graphql_ir::LinkedField;
use graphql_ir::OperationDefinition;
use graphql_ir::Program;
use graphql_ir::ScalarField;
use graphql_ir::Selection;
use graphql_ir::Transformed;
use graphql_ir::TransformedValue;
use graphql_ir::Transformer;
use intern::string_key::StringKey;
use relay_config::ProjectConfig;
use schema::SDLSchema;
use schema::Schema;

use crate::ClientEdgeMetadata;
use crate::RelayResolverMetadata;
use crate::RscSeamMetadata;
use crate::SERVER_DIRECTIVE;

/// Whether a project gets Cell readers: Relay RSC with Cells on
/// (`relayRsc.enableCells`, which the CometJS host mode turns on by default and
/// the Next.js one off). With Cells off, in any host mode, there are none.
fn rsc_cell_readers_enabled(project_config: &ProjectConfig) -> bool {
    project_config
        .relay_rsc_capabilities()
        .is_some_and(|capabilities| capabilities.enable_cells)
}

/// The Cell reader of a server fragment or operation (`rsc_cell_reader`),
/// derived once from the final reader program: codegen prints it inline as
/// `metadata.cellReaderNode`, which the server reads a Cell's reads with.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct RscCellReaderMetadata(pub Arc<FragmentDefinition>);

impl std::hash::Hash for RscCellReaderMetadata {
    fn hash<H: std::hash::Hasher>(&self, state: &mut H) {
        self.0.name.item.hash(state);
    }
}
graphql_ir::associated_data_impl!(RscCellReaderMetadata);

/// Attaches `RscCellReaderMetadata` to each `@server` fragment and each
/// operation of a project with Cells. Codegen emits it only for server
/// operations (those with a server handoff).
pub(crate) fn attach_rsc_cell_readers(
    program: &Program,
    project_config: &ProjectConfig,
) -> Program {
    if !rsc_cell_readers_enabled(project_config) {
        return program.clone();
    }
    let id_field = project_config.schema_config.node_interface_id_field;
    let mut next = Program::new(Arc::clone(&program.schema));
    for fragment in program.fragments() {
        if fragment.directives.named(*SERVER_DIRECTIVE).is_none() {
            next.insert_fragment(Arc::clone(fragment));
            continue;
        }
        let reader = rsc_cell_reader(program, id_field, fragment);
        let mut fragment = FragmentDefinition::clone(fragment);
        fragment
            .directives
            .push(RscCellReaderMetadata(Arc::new(reader)).into());
        next.insert_fragment(Arc::new(fragment));
    }
    for operation in program.operations() {
        if operation.directives.named(*SERVER_DIRECTIVE).is_none() {
            next.insert_operation(Arc::clone(operation));
            continue;
        }
        let root = FragmentDefinition {
            name: operation.name.map(|name| FragmentDefinitionName(name.0)),
            variable_definitions: operation.variable_definitions.clone(),
            selections: operation.selections.clone(),
            used_global_variables: Default::default(),
            directives: operation.directives.clone(),
            type_condition: operation.type_,
        };
        let reader = rsc_cell_reader(program, id_field, &root);
        let mut operation = OperationDefinition::clone(operation);
        operation
            .directives
            .push(RscCellReaderMetadata(Arc::new(reader)).into());
        next.insert_operation(Arc::new(operation));
    }
    next
}

/// What a server rendering read with `fragment` (a `@server` fragment, or a
/// server operation's root fragment), as a Cell's checklist lists it: its
/// selections without what only the server reads or runs, and without the
/// record's own ID (the project's `nodeInterfaceIdField`, `id` by default),
/// which no write changes. RSC fields are renderings a Cell shows, not data it
/// read. A Relay Resolver runs server code, so the reader lists its inputs
/// instead: its root fragment's selections, when that fragment takes no
/// arguments. Client edges are resolved on the server and are not followed.
fn rsc_cell_reader(
    program: &Program,
    id_field: StringKey,
    fragment: &FragmentDefinition,
) -> FragmentDefinition {
    let selections = CellReader {
        program,
        schema: &program.schema,
        id_field,
        server_owned: true,
    }
    .transform_selections(&fragment.selections)
    .replace_or_else(|| fragment.selections.clone());
    FragmentDefinition {
        selections,
        ..fragment.clone()
    }
}

struct CellReader<'program> {
    program: &'program Program,
    schema: &'program SDLSchema,
    /// The project's node ID field (`schema_config.node_interface_id_field`).
    id_field: StringKey,
    /// Whether the selections being read belong to a server-owned document,
    /// where a spread of a client fragment hands it off to the client rather
    /// than being read on the server.
    server_owned: bool,
}

impl CellReader<'_> {
    /// `fragment`'s reads in place of `spread`, as an inline fragment on its type.
    fn inline_fragment(
        &mut self,
        fragment: &FragmentDefinition,
        spread: &FragmentSpread,
    ) -> Transformed<Selection> {
        let selections = self
            .transform_selections(&fragment.selections)
            .replace_or_else(|| fragment.selections.clone());
        if selections.is_empty() {
            return Transformed::Delete;
        }
        Transformed::Replace(Selection::InlineFragment(Arc::new(InlineFragment {
            type_condition: Some(fragment.type_condition),
            directives: vec![],
            selections,
            spread_location: spread.fragment.location,
        })))
    }
}

impl Transformer<'_> for CellReader<'_> {
    const NAME: &'static str = "RscCellReader";
    const VISIT_ARGUMENTS: bool = false;
    const VISIT_DIRECTIVES: bool = false;

    fn transform_fragment_spread(&mut self, spread: &FragmentSpread) -> Transformed<Selection> {
        if RscSeamMetadata::find(&spread.directives).is_some() {
            return Transformed::Delete;
        }
        if RelayResolverMetadata::find(&spread.directives).is_none() {
            // A `@server` fragment's own reader lists what it reads, and a
            // server-owned document hands a client fragment off. A fragment a
            // client-owned resolver input spreads (e.g. through `@inline`) is
            // read on the server and has no reader of its own.
            return match self.program.fragment(spread.fragment.item) {
                Some(fragment)
                    if !self.server_owned
                        && fragment.directives.named(*SERVER_DIRECTIVE).is_none()
                        && fragment.variable_definitions.is_empty() =>
                {
                    self.inline_fragment(fragment, spread)
                }
                _ => Transformed::Keep,
            };
        }
        // A resolver's root fragment: what the resolver read on the server.
        let Some(root) = self
            .program
            .fragment(spread.fragment.item)
            .filter(|root| root.variable_definitions.is_empty())
        else {
            return Transformed::Delete;
        };
        let server_owned = self.server_owned;
        self.server_owned = root.directives.named(*SERVER_DIRECTIVE).is_some();
        let inlined = self.inline_fragment(root, spread);
        self.server_owned = server_owned;
        inlined
    }

    fn transform_scalar_field(&mut self, field: &ScalarField) -> Transformed<Selection> {
        let is_id = field.alias.is_none()
            && field.arguments.is_empty()
            && self.schema.field(field.definition.item).name.item == self.id_field;
        if is_id || RelayResolverMetadata::find(&field.directives).is_some() {
            return Transformed::Delete;
        }
        Transformed::Keep
    }

    fn transform_linked_field(&mut self, field: &LinkedField) -> Transformed<Selection> {
        if RelayResolverMetadata::find(&field.directives).is_some() {
            return Transformed::Delete;
        }
        let selections = self.transform_selections(&field.selections);
        let TransformedValue::Replace(selections) = selections else {
            return Transformed::Keep;
        };
        Transformed::Replace(Selection::LinkedField(Arc::new(LinkedField {
            selections,
            ..field.clone()
        })))
    }

    fn transform_inline_fragment(&mut self, fragment: &InlineFragment) -> Transformed<Selection> {
        if let Some(edge) = ClientEdgeMetadata::find(fragment) {
            // The server follows the edge; the browser watches the backing resolver's inputs.
            return match self.transform_selection(edge.backing_field) {
                Transformed::Keep => Transformed::Replace(edge.backing_field.clone()),
                transformed => transformed,
            };
        }
        self.default_transform_inline_fragment(fragment)
    }
}
