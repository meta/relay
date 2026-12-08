/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

use std::ops::Deref;
use std::sync::Arc;

use common::Diagnostic;
use common::DiagnosticsResult;
use common::Location;
use common::NamedItem;
use common::SourceLocationKey;
use common::WithLocation;
use graphql_ir::Condition;
use graphql_ir::ConditionValue;
use graphql_ir::Directive;
use graphql_ir::FragmentDefinition;
use graphql_ir::FragmentDefinitionName;
use graphql_ir::FragmentSpread;
use graphql_ir::InlineFragment;
use graphql_ir::OperationDefinition;
use graphql_ir::OperationDefinitionName;
use graphql_ir::Program;
use graphql_ir::ProvidedVariableMetadata;
use graphql_ir::Selection;
use graphql_ir::Transformed;
use graphql_ir::TransformedValue;
use graphql_ir::Transformer;
use graphql_ir::Variable;
use graphql_ir::VariableDefinition;
use graphql_ir::VariableName;
use graphql_ir::Visitor;
use graphql_ir::associated_data_impl;
use graphql_syntax::OperationKind;
use intern::Lookup;
use intern::string_key::Intern;
use intern::string_key::StringKey;
use relay_config::ModuleImportConfig;
use relay_config::Surface;
use rustc_hash::FxHashMap;
use rustc_hash::FxHashSet;
use thiserror::Error;

use crate::ClientComponentBoundaryMetadata;
use crate::ModuleMetadata;
use crate::NoInlineFragmentSpreadMetadata;
use crate::RelayResolverMetadata;
use crate::RscSeamMetadata;
use crate::SERVER_DIRECTIVE;
use crate::SplitOperationMetadata;
use crate::get_normalization_operation_name;
use crate::rsc_resolver_fields::is_rsc_seam_field;
use crate::rsc_seam_arguments;
use crate::util::sort_diagnostics_by_source;

/// Compiler-only references required to hydrate a server operation response.
#[derive(Clone, Debug, Eq, Hash, PartialEq)]
pub struct ServerOperationHandoffMetadata {
    /// Reader and normalization artifacts for client fragment boundaries.
    pub client_fragments: Vec<ServerOperationClientFragment>,
    /// The Relay RSC Resolver fields the operation selects.
    pub rsc_seams: Vec<RscSeamMetadata>,
    /// The `@module` fragments without module providers (Haste, or providers
    /// only for Resolvers) that the handoff reaches and that reach an RSC
    /// field, at any depth: the client loads such a branch by the
    /// normalization name its record holds, and gets the fragment's
    /// `$handoffNormalization` under that name.
    pub handoff_modules: Vec<WithLocation<FragmentDefinitionName>>,
}
associated_data_impl!(ServerOperationHandoffMetadata);

/// One client fragment referenced by a server operation handoff.
#[derive(Clone, Debug, Eq, Hash, Ord, PartialEq, PartialOrd)]
pub struct ServerOperationClientFragment {
    /// The Reader fragment exposed to client code.
    pub fragment: FragmentDefinitionName,
    /// The normalization artifact used to publish the fragment's fields.
    pub client_normalization_operation: OperationDefinitionName,
    /// The source location used to resolve both generated artifacts.
    pub fragment_location: Location,
    /// The operation variables the boundary's normalization reads, sorted.
    /// A runtime that executes the boundary on its own needs these values
    /// and no other operation variables.
    pub root_variables: Vec<VariableName>,
    /// The provider-backed `@module` branches of the boundary's
    /// normalization. Their providers are functions, so the handoff names
    /// them by the exports of a generated `'use client'` module.
    pub module_providers: Vec<ModuleProviderBranch>,
}

/// A provider-backed `@module` branch: the `@match` document it belongs to,
/// the fragment its operation provider loads, and the component module its
/// component provider loads. Two `@match` fields can spread one fragment with
/// different components, so a branch is its document and fragment together.
#[derive(Clone, Debug, Eq, Hash, Ord, PartialEq, PartialOrd)]
pub struct ModuleProviderBranch {
    pub document_name: StringKey,
    pub fragment_name: FragmentDefinitionName,
    pub fragment_location: Location,
    pub module_name: StringKey,
    pub module_source_location: SourceLocationKey,
    /// The fragment reaches an RSC field: the operation provider loads its
    /// `$handoffNormalization`.
    pub handoff: bool,
}

impl ModuleProviderBranch {
    /// The key of the branch's `component` or `operation` provider in a
    /// handoff's `moduleProviders`.
    pub fn provider_key(&self, kind: &str) -> String {
        format!("{kind}${}${}", self.document_name, self.fragment_name)
    }

    /// The name the generated providers module exports the provider as: its
    /// key, with any character a JavaScript identifier cannot hold replaced.
    pub fn export_name(&self, kind: &str) -> String {
        self.provider_key(kind)
            .chars()
            .map(|c| match c {
                'a'..='z' | 'A'..='Z' | '0'..='9' | '_' | '$' => c,
                _ => '_',
            })
            .collect()
    }
}

/// Marks an RSC field in a client fragment's `$handoffNormalization`: codegen
/// prints the Reader's `rsc$<definitionID>` scalar there, not the root
/// fragment's normalization, which only the server reads.
#[derive(Clone, Copy, Debug, Eq, Hash, PartialEq)]
pub struct HandoffRscSeamMetadata;
associated_data_impl!(HandoffRscSeamMetadata);

/// Marks a `@module` selection in a client-safe normalization whose fragment
/// reaches an RSC field: the client loads the fragment's
/// `$handoffNormalization`, not its normalization, which only the server
/// reads.
#[derive(Clone, Copy, Debug, Eq, Hash, PartialEq)]
pub struct HandoffModuleMetadata;
associated_data_impl!(HandoffModuleMetadata);

/// The client-safe normalization of a split operation that reaches an RSC
/// field.
pub fn handoff_normalization_name(name: OperationDefinitionName) -> OperationDefinitionName {
    let name = name.0.lookup();
    let base = name.strip_suffix("$normalization").unwrap_or(name);
    OperationDefinitionName(format!("{base}$handoffNormalization").intern())
}

/// On a client-rooted operation that reads RSC fields, the full
/// request the server executes. The operation itself keeps the client-safe
/// normalization; codegen writes this one to `<Name>$serverRequest`.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ClientRootedServerRequest(pub Arc<OperationDefinition>);
impl std::hash::Hash for ClientRootedServerRequest {
    fn hash<H: std::hash::Hasher>(&self, state: &mut H) {
        self.0.name.item.hash(state);
    }
}
associated_data_impl!(ClientRootedServerRequest);

/// Marks that full server request, whose artifact carries
/// the operation's text with its persisted ID: the server executes it.
#[derive(Clone, Copy, Debug, Eq, Hash, PartialEq)]
pub struct ClientRootedServerHalf;
associated_data_impl!(ClientRootedServerHalf);

/// A program with its operations indexed by name: `Program::operation` scans
/// every operation, and these passes look one up per server operation, split
/// operation and spread. As with `Program::operation`, the first operation
/// with a name wins.
struct IndexedProgram<'program> {
    program: &'program Program,
    operations: FxHashMap<OperationDefinitionName, &'program Arc<OperationDefinition>>,
}

impl<'program> IndexedProgram<'program> {
    fn new(program: &'program Program) -> Self {
        let mut operations = FxHashMap::default();
        for operation in program.operations() {
            operations.entry(operation.name.item).or_insert(operation);
        }
        Self {
            program,
            operations,
        }
    }

    fn operation(
        &self,
        name: OperationDefinitionName,
    ) -> Option<&'program Arc<OperationDefinition>> {
        self.operations.get(&name).copied()
    }
}

impl Deref for IndexedProgram<'_> {
    type Target = Program;

    fn deref(&self) -> &Program {
        self.program
    }
}

/// Records on every explicit server query what it hands off to the client
/// (`serverHandoff`): its client fragments, with the operation variables each
/// one reads, and the Relay RSC Resolver fields it selects.
pub(crate) fn generate_server_operation_handoffs(
    program: &Program,
    fragments_program: &Program,
    module_import_config: &ModuleImportConfig,
    allow_client_rooted_operations: bool,
) -> DiagnosticsResult<Program> {
    let indexed_program = IndexedProgram::new(program);
    let indexed_fragments_program = IndexedProgram::new(fragments_program);
    let mut nested = NestedDocuments {
        program: &indexed_program,
        fragments_program,
        edges: Default::default(),
        handoffs: Default::default(),
    };
    // A client query or mutation that reaches a Relay RSC
    // field or a server value, where the host allows client-rooted
    // operations, gets the same handoff metadata on a full server request,
    // plus a client-safe normalization of its own. Validation has rejected
    // the rest (subscriptions, a host without the capability). One projection
    // classifies an operation and builds its handoff.
    // A server value is known by its `@server` root fragment, which only the
    // program before inlining still has.
    let classify = allow_client_rooted_operations
        && fragments_program
            .schema
            .get_fields()
            .any(|field| is_rsc_seam_field(fragments_program, field));
    let mut client_rooted: FxHashSet<OperationDefinitionName> = FxHashSet::default();
    let mut server_operations = Vec::new();
    for operation in program.operations() {
        let is_server = operation.directives.named(*SERVER_DIRECTIVE).is_some();
        if !is_server
            && !(classify
                && matches!(
                    operation.kind,
                    OperationKind::Query | OperationKind::Mutation
                )
                && SplitOperationMetadata::find(&operation.directives).is_none())
        {
            continue;
        }
        let mut collector = HandoffCollector::new(&indexed_program);
        collector.visit_selections(&operation.selections);
        if !is_server {
            let reaches_seam = !collector.rsc_seams.is_empty()
                || collector.client_fragments.iter().any(|client_fragment| {
                    nested.reaches_rsc_field(client_fragment.client_normalization_operation)
                });
            if !reaches_seam {
                continue;
            }
            client_rooted.insert(operation.name.item);
        }
        server_operations.push((Arc::clone(operation), collector));
    }
    let mut safe_selections: FxHashMap<OperationDefinitionName, Vec<Selection>> =
        FxHashMap::default();
    if server_operations.is_empty() {
        return Ok(program.clone());
    }
    server_operations.sort_unstable_by_key(|(operation, _)| operation.name.item);

    let mut next_program = program.clone();
    let mut handoffs = FxHashMap::default();
    let mut errors = Vec::new();

    for (operation, mut collector) in server_operations {
        nested.close_over(&mut collector);
        if !collector.errors.is_empty() {
            errors.append(&mut collector.errors);
            continue;
        }
        if client_rooted.contains(&operation.name.item) {
            let mut transform = HandoffSeams {
                documents: &mut nested,
                unsafe_location: None,
                handoff_modules: Vec::new(),
            };
            let selections = transform.transform_selections(&operation.selections);
            let unsafe_location = transform.unsafe_location;
            let marked = transform.handoff_modules;
            if let Some(module) = reachable_handoff_modules(&mut nested, marked)
                .into_iter()
                .find(|module| !has_module_providers(module_import_config, module))
            {
                errors.push(Diagnostic::error(
                    ValidationMessage::ClientRootedModuleRscField {
                        operation_name: operation.name.item,
                    },
                    module.location,
                ));
                continue;
            }
            // The client-safe normalization replaces every field it reaches;
            // one reached through a separate normalization artifact cannot
            // be replaced, so the operation is rejected.
            match (unsafe_location, selections) {
                (None, TransformedValue::Replace(selections)) => {
                    safe_selections.insert(operation.name.item, selections);
                }
                (location, _) => {
                    errors.push(Diagnostic::error(
                        ValidationMessage::ClientRootedRscFieldUnsupported {
                            operation_name: operation.name.item,
                        },
                        location.unwrap_or(operation.name.location),
                    ));
                    continue;
                }
            }
        }

        collector.client_fragments.sort_unstable();
        collector.client_fragments.dedup();
        let mut handoff_modules = Vec::new();
        for client_fragment in &mut collector.client_fragments {
            let boundary_normalization = client_fragment.client_normalization_operation;
            let normalization = match nested.handoff(client_fragment.client_normalization_operation)
            {
                Some(Ok(handoff)) => {
                    client_fragment.client_normalization_operation = handoff.name.item;
                    Some(handoff)
                }
                Some(Err(location)) => {
                    errors.push(Diagnostic::error(
                        ValidationMessage::NoInlineRscField {
                            fragment_name: client_fragment.fragment,
                        },
                        *location,
                    ));
                    continue;
                }
                None => None,
            };
            client_fragment.root_variables = boundary_root_variables(
                &indexed_program,
                &indexed_fragments_program,
                &operation,
                client_fragment,
                normalization,
            );
            let selections = match normalization {
                Some(handoff) => Some(handoff.selections.clone()),
                None => indexed_program
                    .operation(boundary_normalization)
                    .map(|operation| operation.selections.clone()),
            };
            let branches = selections.map_or_else(Vec::new, |selections| {
                all_module_branches(&mut nested, &selections)
            });
            let mut providers: Vec<_> = branches
                .iter()
                .filter(|(module, _)| has_module_providers(module_import_config, module))
                .map(|(module, handoff)| ModuleProviderBranch {
                    document_name: module.key,
                    fragment_name: module.fragment_name,
                    fragment_location: module.fragment_source_location,
                    module_name: module.module_name,
                    module_source_location: module.module_source_location,
                    handoff: *handoff,
                })
                .collect();
            providers.sort_unstable();
            providers.dedup();
            client_fragment.module_providers = providers;
            handoff_modules.extend(
                branches
                    .into_iter()
                    .filter(|(_, handoff)| *handoff)
                    .map(|(module, _)| module),
            );
        }
        let reachable = reachable_handoff_modules(&mut nested, handoff_modules);
        let mut handoff_modules: Vec<_> = reachable
            .iter()
            .filter(|module| !has_module_providers(module_import_config, module))
            .map(|module| WithLocation::new(module.fragment_source_location, module.fragment_name))
            .collect();
        handoff_modules.sort_unstable_by_key(|module| module.item);
        handoffs.insert(
            operation.name.item,
            ServerOperationHandoffMetadata {
                client_fragments: collector.client_fragments,
                rsc_seams: collector.rsc_seams,
                handoff_modules,
            },
        );
    }

    if !errors.is_empty() {
        sort_diagnostics_by_source(&mut errors);
        return Err(errors);
    }
    let mut handoff_operations: Vec<_> = nested
        .handoffs
        .into_values()
        .filter_map(|handoff| handoff?.ok())
        .collect();
    handoff_operations.sort_unstable_by_key(|operation| operation.name.item);
    for operation in handoff_operations {
        next_program.insert_operation(Arc::new(operation));
    }

    for operation in &mut next_program.operations {
        let name = operation.name.item;
        if let Some(handoff) = handoffs.remove(&name) {
            Arc::make_mut(operation).directives.push(handoff.into());
        }
    }
    // Placement. The operation keeps its client-safe normalization
    // and carries the full request for the server. Its provided variables are
    // only those its client-safe selections read: the client computes and
    // sends those; the server computes the rest (server-only selections).
    // The full request is an operation of its own until the normalization
    // transforms after this one have run (see
    // `attach_client_rooted_server_requests`).
    let indexed_next_program = IndexedProgram::new(&next_program);
    let client_used: FxHashMap<OperationDefinitionName, FxHashSet<VariableName>> = safe_selections
        .iter()
        .map(|(name, selections)| {
            let mut collector =
                UsedVariableCollector::new(&indexed_next_program, fragments_program);
            collector.visit_selections(selections);
            (*name, collector.names)
        })
        .collect();
    let mut server_requests = Vec::new();
    for operation in &mut next_program.operations {
        if let Some(selections) = safe_selections.remove(&operation.name.item)
            && let Some(original) = indexed_program.operation(operation.name.item)
        {
            let mut server_request = operation.as_ref().clone();
            server_request.name.item = server_request_name(operation.name.item);
            server_request
                .directives
                .push(ClientRootedServerHalf.into());
            server_requests.push(Arc::new(server_request));
            let directives = original.directives.clone();
            let used = &client_used[&operation.name.item];
            let variable_definitions = original
                .variable_definitions
                .iter()
                .filter(|definition| {
                    ProvidedVariableMetadata::find(&definition.directives).is_none()
                        || used.contains(&definition.name.item)
                })
                .cloned()
                .collect();
            *operation = Arc::new(OperationDefinition {
                selections,
                directives,
                variable_definitions,
                ..original.as_ref().clone()
            });
        }
    }
    for server_request in server_requests {
        next_program.insert_operation(server_request);
    }
    Ok(next_program)
}

fn server_request_name(name: OperationDefinitionName) -> OperationDefinitionName {
    OperationDefinitionName(format!("{name}$serverRequest").intern())
}

/// Moves each client-rooted operation's full server
/// request, which the normalization transforms after
/// `generate_server_operation_handoffs` processed as an operation of its own,
/// back onto the operation (`ClientRootedServerRequest`) under its name.
pub(crate) fn attach_client_rooted_server_requests(program: &Program) -> Program {
    let mut requests: FxHashMap<OperationDefinitionName, Arc<OperationDefinition>> = program
        .operations()
        .filter(|operation| ClientRootedServerHalf::find(&operation.directives).is_some())
        .filter_map(|operation| {
            let name = operation
                .name
                .item
                .0
                .lookup()
                .strip_suffix("$serverRequest")?;
            let name = OperationDefinitionName(name.intern());
            let mut request = operation.as_ref().clone();
            request.name.item = name;
            Some((name, Arc::new(request)))
        })
        .collect();
    if requests.is_empty() {
        return program.clone();
    }
    let mut next_program = Program::new(Arc::clone(&program.schema));
    for fragment in program.fragments() {
        next_program.insert_fragment(Arc::clone(fragment));
    }
    for operation in program.operations() {
        if ClientRootedServerHalf::find(&operation.directives).is_some() {
            continue;
        }
        let mut operation = Arc::clone(operation);
        if let Some(request) = requests.remove(&operation.name.item) {
            Arc::make_mut(&mut operation)
                .directives
                .push(ClientRootedServerRequest(request).into());
        }
        next_program.insert_operation(operation);
    }
    next_program
}

/// The `@module` selections in an artifact's normalization, which inlines
/// every fragment it spreads but a `@no_inline` one (its own artifact) and an
/// RSC field's root fragment, each with whether its fragment reaches an RSC
/// field (`HandoffModuleMetadata`).
fn module_branches(program: &Program, selections: &[Selection]) -> Vec<(ModuleMetadata, bool)> {
    let mut finder = BranchFinder {
        program,
        visited_fragments: FxHashSet::default(),
        branches: Vec::new(),
    };
    finder.visit_selections(selections);
    finder.branches
}

/// As codegen decides whether a `ModuleImport` gets providers.
fn has_module_providers(config: &ModuleImportConfig, module: &ModuleMetadata) -> bool {
    config.dynamic_module_provider.is_some()
        && (config.surface != Some(Surface::Resolvers) || module.read_time_resolvers)
}

/// `modules` (`@module` selections marked with `HandoffModuleMetadata`) and
/// the ones their fragments' `$handoffNormalization`s mark in turn, each once.
fn reachable_handoff_modules(
    nested: &mut NestedDocuments<'_>,
    mut pending: Vec<ModuleMetadata>,
) -> Vec<ModuleMetadata> {
    let program = nested.program;
    let mut found = FxHashSet::default();
    let mut modules = Vec::new();
    while let Some(module) = pending.pop() {
        if !found.insert(module.fragment_name) {
            continue;
        }
        if let Some(Ok(handoff)) = nested.handoff(module_normalization_name(&module)) {
            pending.extend(
                module_branches(program, &handoff.selections)
                    .into_iter()
                    .filter(|(_, handoff)| *handoff)
                    .map(|(module, _)| module),
            );
        }
        modules.push(module);
    }
    modules
}

/// The `@module` branches `selections` reach and, at any depth, the ones each
/// branch's own split operation selects (its `$handoffNormalization` if
/// marked), each once.
fn all_module_branches(
    nested: &mut NestedDocuments<'_>,
    selections: &[Selection],
) -> Vec<(ModuleMetadata, bool)> {
    let program = nested.program;
    let mut pending = module_branches(program, selections);
    let mut found = FxHashSet::default();
    let mut branches = Vec::new();
    while let Some((module, handoff)) = pending.pop() {
        if !found.insert((module.key, module.fragment_name)) {
            continue;
        }
        let name = module_normalization_name(&module);
        if handoff {
            if let Some(Ok(operation)) = nested.handoff(name) {
                pending.extend(module_branches(program, &operation.selections));
            }
        } else if let Some(operation) = program.operation(name) {
            pending.extend(module_branches(program, &operation.selections));
        }
        branches.push((module, handoff));
    }
    branches
}

fn module_normalization_name(module: &ModuleMetadata) -> OperationDefinitionName {
    OperationDefinitionName(get_normalization_operation_name(module.fragment_name.0).intern())
}

struct BranchFinder<'program> {
    program: &'program Program,
    visited_fragments: FxHashSet<FragmentDefinitionName>,
    branches: Vec<(ModuleMetadata, bool)>,
}

impl Visitor for BranchFinder<'_> {
    const NAME: &'static str = "BranchFinder";
    const VISIT_ARGUMENTS: bool = false;
    const VISIT_DIRECTIVES: bool = false;

    // A module's own selections are in its normalization's artifact.
    fn visit_inline_fragment(&mut self, fragment: &InlineFragment) {
        let Some(module) = ModuleMetadata::find(&fragment.directives) else {
            return self.default_visit_inline_fragment(fragment);
        };
        let handoff = HandoffModuleMetadata::find(&fragment.directives).is_some();
        self.branches.push((module.clone(), handoff));
    }

    fn visit_fragment_spread(&mut self, spread: &FragmentSpread) {
        if NoInlineFragmentSpreadMetadata::find(&spread.directives).is_none()
            && RscSeamMetadata::find(&spread.directives).is_none()
            && self.visited_fragments.insert(spread.fragment.item)
            && let Some(fragment) = self.program.fragment(spread.fragment.item)
        {
            self.visit_selections(&fragment.selections);
        }
    }
}

/// What one split operation selects directly: the RSC fields and the client
/// boundaries in an RSC field's root fragment (S→C), and the RSC fields in a
/// client fragment (C→S).
struct Edges {
    rsc_seams: Vec<RscSeamMetadata>,
    client_fragments: Vec<ServerOperationClientFragment>,
}

/// The documents a server operation hands off below its own RSC fields and
/// client boundaries, at any depth. Each split operation's edges are found
/// once for all server operations.
struct NestedDocuments<'program> {
    program: &'program IndexedProgram<'program>,
    fragments_program: &'program Program,
    edges: FxHashMap<OperationDefinitionName, Arc<Edges>>,
    handoffs: FxHashMap<OperationDefinitionName, Option<Result<OperationDefinition, Location>>>,
}

impl<'program> NestedDocuments<'program> {
    /// A base project writes the split operation of its fragment (an RSC root
    /// fragment, or a `@no_inline` or client fragment).
    fn base_fragment(&self, name: OperationDefinitionName) -> Option<&'program FragmentDefinition> {
        let lookup = name.0.lookup();
        let fragment_name = lookup.strip_suffix("$normalization").unwrap_or(lookup);
        self.fragments_program
            .fragment(FragmentDefinitionName(fragment_name.intern()))
            .map(|fragment| fragment.as_ref())
    }

    /// The split operation's edges, with its projection errors the first
    /// time they are found.
    fn edges(&mut self, name: OperationDefinitionName) -> (Arc<Edges>, Vec<Diagnostic>) {
        if let Some(edges) = self.edges.get(&name) {
            return (Arc::clone(edges), Vec::new());
        }
        let mut projector = HandoffCollector::new(self.program);
        if let Some(operation) = self.program.operation(name) {
            projector.visit_selections(&operation.selections);
        } else {
            // Without the split operation, the edges come from the fragment,
            // with its spreads inlined here.
            let fragment = self.base_fragment(name).unwrap_or_else(|| {
                panic!(
                    "should have split operation `{name}` or the fragment it normalizes, which an RSC field or a client boundary names"
                )
            });
            projector.fragments = Some(self.fragments_program);
            projector.visit_selections(&fragment.selections);
        }
        let edges = Arc::new(Edges {
            rsc_seams: projector.rsc_seams,
            client_fragments: projector.client_fragments,
        });
        self.edges.insert(name, Arc::clone(&edges));
        (edges, projector.errors)
    }

    /// Adds every RSC field and client boundary reachable from the ones the
    /// operation selects, visiting each split operation once. The first
    /// occurrence of each RSC field is kept.
    fn close_over(&mut self, projector: &mut HandoffCollector<'_>) {
        let mut seen = FxHashSet::default();
        projector
            .rsc_seams
            .retain(|seam| seen.insert(seam.definition_id));
        // A root fragment is server-owned, so its projection errors are
        // reported. A client fragment's normalization may spread `@no_inline`
        // fragments that a base project normalizes.
        let mut pending: Vec<_> = projector
            .rsc_seams
            .iter()
            .map(|seam| (seam.normalization_operation, true))
            .chain(
                projector
                    .client_fragments
                    .iter()
                    .map(|boundary| (boundary.client_normalization_operation, false)),
            )
            .collect();
        let mut visited = FxHashSet::default();
        while let Some((name, is_server)) = pending.pop() {
            if !visited.insert(name) {
                continue;
            }
            let (edges, errors) = self.edges(name);
            if is_server {
                projector.errors.extend(errors);
            }
            for seam in &edges.rsc_seams {
                if seen.insert(seam.definition_id) {
                    pending.push((seam.normalization_operation, true));
                    projector.rsc_seams.push(seam.clone());
                }
            }
            for boundary in &edges.client_fragments {
                pending.push((boundary.client_normalization_operation, false));
                projector.client_fragments.push(boundary.clone());
            }
        }
    }
}

struct HandoffCollector<'program> {
    program: &'program IndexedProgram<'program>,
    /// Where to find a spread fragment that is not inlined yet.
    fragments: Option<&'program Program>,
    client_fragments: Vec<ServerOperationClientFragment>,
    rsc_seams: Vec<RscSeamMetadata>,
    visited_fragments: FxHashSet<FragmentDefinitionName>,
    errors: Vec<Diagnostic>,
}

impl<'program> HandoffCollector<'program> {
    fn new(program: &'program IndexedProgram<'program>) -> Self {
        Self {
            program,
            fragments: None,
            client_fragments: Vec::new(),
            rsc_seams: Vec::new(),
            visited_fragments: FxHashSet::default(),
            errors: Vec::new(),
        }
    }
}

impl Visitor for HandoffCollector<'_> {
    const NAME: &'static str = "HandoffCollector";
    const VISIT_ARGUMENTS: bool = false;
    const VISIT_DIRECTIVES: bool = false;

    fn visit_fragment_spread(&mut self, spread: &FragmentSpread) {
        if let Some(seam) = RscSeamMetadata::find(&spread.directives) {
            self.rsc_seams.push(seam.clone());
            return;
        }

        if let Some(boundary) = ClientComponentBoundaryMetadata::find(&spread.directives) {
            self.client_fragments.push(ServerOperationClientFragment {
                fragment: boundary.fragment,
                client_normalization_operation: boundary.normalization_operation,
                fragment_location: boundary.fragment_location,
                root_variables: Vec::new(),
                module_providers: Vec::new(),
            });
            return;
        }

        if !self.visited_fragments.insert(spread.fragment.item) {
            return;
        }
        if let Some(fragment) = self
            .fragments
            .and_then(|fragments| fragments.fragment(spread.fragment.item))
        {
            self.visit_selections(&fragment.selections);
            return;
        }

        // A server-owned `@no_inline` fragment's selections live in its
        // normalization operation, which a base project does not provide.
        let program = self.program;
        if NoInlineFragmentSpreadMetadata::find(&spread.directives).is_some()
            && let Some(operation) =
                program.operation(OperationDefinitionName(spread.fragment.item.0))
        {
            self.visit_selections(&operation.selections);
            return;
        }

        if NoInlineFragmentSpreadMetadata::find(&spread.directives).is_some() {
            self.errors.push(Diagnostic::error(
                ValidationMessage::NoInlineFragmentUnsupported {
                    fragment_name: spread.fragment.item,
                },
                spread.fragment.location,
            ));
            return;
        }
        // This pass runs before `inline_fragments` inlines the spread.
        if let Some(fragment) = self.program.fragment(spread.fragment.item) {
            self.visit_selections(&fragment.selections);
        }
    }
}

impl NestedDocuments<'_> {
    /// A client boundary's normalization with each RSC field as the Reader's
    /// `rsc$<definitionID>` scalar, with the field's full public arguments,
    /// if it selects one: what the server hands off and the client
    /// publishes. The root fragments' selections stay on the server. An RSC
    /// field the boundary reaches through a normalization that is its own
    /// artifact (`@no_inline`, or a base project's) is not supported yet: it
    /// is an error at that location instead. Found once per split operation.
    fn handoff(
        &mut self,
        name: OperationDefinitionName,
    ) -> Option<&Result<OperationDefinition, Location>> {
        if !self.handoffs.contains_key(&name) {
            // A `@module` cycle finds this placeholder.
            self.handoffs.insert(name, None);
            let handoff = self.find_handoff(name);
            self.handoffs.insert(name, handoff);
        }
        self.handoffs[&name].as_ref()
    }

    fn find_handoff(
        &mut self,
        name: OperationDefinitionName,
    ) -> Option<Result<OperationDefinition, Location>> {
        let program = self.program;
        let Some(operation) = program.operation(name) else {
            if !self.reaches_rsc_field(name) {
                return None;
            }
            let fragment = self
                .base_fragment(name)
                .expect("should have the fragment whose edges were found");
            return Some(Err(fragment.name.location));
        };
        let mut transform = HandoffSeams {
            documents: self,
            unsafe_location: None,
            handoff_modules: Vec::new(),
        };
        let selections = transform.transform_selections(&operation.selections);
        if let Some(location) = transform.unsafe_location {
            return Some(Err(location));
        }
        let TransformedValue::Replace(selections) = selections else {
            return None;
        };
        Some(Ok(OperationDefinition {
            name: WithLocation::new(operation.name.location, handoff_normalization_name(name)),
            selections,
            ..operation.as_ref().clone()
        }))
    }

    /// Whether a split operation reaches an RSC field.
    fn reaches_rsc_field(&mut self, name: OperationDefinitionName) -> bool {
        !self.edges(name).0.rsc_seams.is_empty()
    }
}

struct HandoffSeams<'a, 'program> {
    documents: &'a mut NestedDocuments<'program>,
    unsafe_location: Option<Location>,
    /// The `@module` selections marked with `HandoffModuleMetadata`.
    handoff_modules: Vec<ModuleMetadata>,
}

impl Transformer<'_> for HandoffSeams<'_, '_> {
    const NAME: &'static str = "HandoffSeams";
    const VISIT_ARGUMENTS: bool = false;
    const VISIT_DIRECTIVES: bool = false;

    // A `@module` branch's selections are in its fragment's split operation,
    // which gets its own `$handoffNormalization` if it reaches an RSC field.
    fn transform_inline_fragment(&mut self, fragment: &InlineFragment) -> Transformed<Selection> {
        let Some(module) = ModuleMetadata::find(&fragment.directives) else {
            return self.default_transform_inline_fragment(fragment);
        };
        let name = module_normalization_name(module);
        let handoff = self
            .documents
            .handoff(name)
            .map(|handoff| handoff.as_ref().map(|_| ()).map_err(|location| *location));
        match handoff {
            Some(Err(location)) => {
                self.unsafe_location.get_or_insert(location);
                return Transformed::Keep;
            }
            // A split operation whose handoff is being found (a `@module`
            // cycle) is marked if it reaches an RSC field.
            None if !self.documents.reaches_rsc_field(name) => return Transformed::Keep,
            _ => {}
        }
        self.handoff_modules.push(module.clone());
        let mut directives = fragment.directives.clone();
        directives.push(HandoffModuleMetadata.into());
        Transformed::Replace(Selection::InlineFragment(Arc::new(InlineFragment {
            directives,
            ..fragment.clone()
        })))
    }

    fn transform_fragment_spread(&mut self, spread: &FragmentSpread) -> Transformed<Selection> {
        let Some(seam) = RscSeamMetadata::find(&spread.directives) else {
            if NoInlineFragmentSpreadMetadata::find(&spread.directives).is_some() {
                if self.unsafe_location.is_none()
                    && self
                        .documents
                        .reaches_rsc_field(OperationDefinitionName(spread.fragment.item.0))
                {
                    self.unsafe_location = Some(spread.fragment.location);
                }
                return Transformed::Keep;
            }
            if ClientComponentBoundaryMetadata::find(&spread.directives).is_some() {
                return Transformed::Keep;
            }
            // This runs before `inline_fragments`: a fragment that reaches an
            // RSC field is inlined here, so that its seams are lowered too.
            let program = self.documents.program;
            let Some(fragment) = program.fragment(spread.fragment.item) else {
                return Transformed::Keep;
            };
            let TransformedValue::Replace(selections) =
                self.transform_selections(&fragment.selections)
            else {
                return Transformed::Keep;
            };
            return Transformed::Replace(Selection::InlineFragment(Arc::new(InlineFragment {
                type_condition: Some(fragment.type_condition),
                directives: Vec::new(),
                selections,
                spread_location: spread.fragment.location,
            })));
        };
        let mut directives = spread.directives.clone();
        directives.push(HandoffRscSeamMetadata.into());
        Transformed::Replace(Selection::FragmentSpread(Arc::new(FragmentSpread {
            arguments: rsc_seam_arguments(spread, seam),
            directives,
            ..spread.clone()
        })))
    }
}

/// The operation variables a client boundary's normalization reads, excluding
/// its own fragment arguments.
fn boundary_root_variables(
    program: &IndexedProgram<'_>,
    fragments_program: &IndexedProgram<'_>,
    operation: &OperationDefinition,
    client_fragment: &ServerOperationClientFragment,
    // Its client-safe handoff normalization, if it has one.
    normalization: Option<&OperationDefinition>,
) -> Vec<VariableName> {
    let is_defined = |definitions: &[VariableDefinition], name: &VariableName| {
        definitions
            .iter()
            .any(|definition| definition.name.item == *name)
    };
    let mut root_variables: Vec<VariableName> = if let Some(normalization) =
        normalization.or_else(|| {
            program
                .operation(client_fragment.client_normalization_operation)
                .map(|operation| operation.as_ref())
        }) {
        let mut collector = UsedVariableCollector::new(program, fragments_program);
        collector.visit_selections(&normalization.selections);
        collector
            .names
            .into_iter()
            .filter(|name| {
                !is_defined(&normalization.variable_definitions, name)
                    && is_defined(&operation.variable_definitions, name)
            })
            .collect()
    } else {
        // A base project's normalization: the operation variables its
        // fragment reads, outside each fragment's own arguments.
        let fragment = fragments_program
            .fragment(client_fragment.fragment)
            .unwrap_or_else(|| {
                panic!(
                    "should have the definition of client fragment `{}`, which a client boundary names",
                    client_fragment.fragment
                )
            });
        let mut collector = UsedVariableCollector::new(fragments_program, fragments_program);
        collector.visit_fragment(fragment);
        collector
            .names
            .into_iter()
            .filter(|name| is_defined(&operation.variable_definitions, name))
            .collect()
    };
    root_variables.sort_unstable();
    root_variables
}

/// Collects the variables that selections read, including inside the
/// normalization operations of the fragments they spread: those split
/// operations read operation variables at runtime too.
struct UsedVariableCollector<'program> {
    program: &'program IndexedProgram<'program>,
    // Where a base project's fragments are defined: a derived project's
    // normalizations spread them, but `program` has neither their
    // definitions nor their split operations.
    fragments_program: &'program Program,
    names: FxHashSet<VariableName>,
    // The arguments of the fragment whose definition is being visited.
    local_names: FxHashSet<VariableName>,
    visited_fragments: FxHashSet<FragmentDefinitionName>,
}

impl<'program> UsedVariableCollector<'program> {
    fn new(
        program: &'program IndexedProgram<'program>,
        fragments_program: &'program Program,
    ) -> Self {
        Self {
            program,
            fragments_program,
            names: FxHashSet::default(),
            local_names: FxHashSet::default(),
            visited_fragments: FxHashSet::default(),
        }
    }
}

impl Visitor for UsedVariableCollector<'_> {
    const NAME: &'static str = "UsedVariableCollector";
    const VISIT_ARGUMENTS: bool = true;
    const VISIT_DIRECTIVES: bool = true;

    fn visit_fragment(&mut self, fragment: &FragmentDefinition) {
        let local_names = fragment
            .variable_definitions
            .iter()
            .filter(|definition| ProvidedVariableMetadata::find(&definition.directives).is_none())
            .map(|definition| definition.name.item)
            .collect();
        let outer = std::mem::replace(&mut self.local_names, local_names);
        self.visit_selections(&fragment.selections);
        self.local_names = outer;
    }

    fn visit_variable(&mut self, variable: &Variable) {
        if !self.local_names.contains(&variable.name.item) {
            self.names.insert(variable.name.item);
        }
    }

    // A base fragment's definition still holds the branches that a constant
    // condition removes from its normalization.
    fn visit_condition(&mut self, condition: &Condition) {
        if let ConditionValue::Constant(value) = condition.value
            && value != condition.passing_value
        {
            return;
        }
        self.default_visit_condition(condition);
    }

    fn visit_directive(&mut self, directive: &Directive) {
        if directive.name.item == RelayResolverMetadata::directive_name()
            && let Some(resolver) = RelayResolverMetadata::from(directive)
        {
            self.visit_arguments(&resolver.field_arguments);
        }
        self.default_visit_directive(directive);
    }

    fn visit_fragment_spread(&mut self, spread: &FragmentSpread) {
        self.default_visit_fragment_spread(spread);
        if HandoffRscSeamMetadata::find(&spread.directives).is_some()
            || !self.visited_fragments.insert(spread.fragment.item)
        {
            return;
        }
        let normalization_operation =
            match ClientComponentBoundaryMetadata::find(&spread.directives) {
                Some(boundary) => Some(boundary.normalization_operation),
                None => NoInlineFragmentSpreadMetadata::find(&spread.directives)
                    .map(|_| OperationDefinitionName(spread.fragment.item.0)),
            };
        if let Some(operation) =
            normalization_operation.and_then(|name| self.program.operation(name))
        {
            // A split operation renames its fragment's own arguments, so no
            // enclosing fragment's arguments are in scope there.
            let outer = std::mem::take(&mut self.local_names);
            self.visit_selections(&operation.selections);
            self.local_names = outer;
        } else {
            // A `@no_inline` spread names its split operation; its signature
            // names the fragment.
            let fragment_name = spread
                .signature
                .as_ref()
                .map_or(spread.fragment.item, |signature| signature.name.item);
            if let Some(fragment) = self
                .program
                .fragment(fragment_name)
                .or_else(|| self.fragments_program.fragment(fragment_name))
            {
                self.visit_fragment(fragment);
            }
        }
    }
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
    #[error("Server-owned operations do not yet support non-inlined fragment `{fragment_name}`.")]
    NoInlineFragmentUnsupported {
        fragment_name: FragmentDefinitionName,
    },
    #[error(
        "Relay RSC cannot hand off client fragment `{fragment_name}` yet: it reaches a Relay RSC field through this fragment, whose normalization is its own artifact (`@no_inline`, or a base project's), which Relay RSC does not support yet."
    )]
    NoInlineRscField {
        fragment_name: FragmentDefinitionName,
    },

    #[error(
        "Client-rooted operation `{operation_name}` reaches a Relay RSC field through a fragment whose normalization is its own artifact (`@no_inline`, or a base project's), which Relay RSC does not support yet."
    )]
    ClientRootedRscFieldUnsupported {
        operation_name: OperationDefinitionName,
    },

    #[error(
        "Client-rooted operation `{operation_name}` reaches a Relay RSC field through this `@module` fragment, which has no module providers (`moduleImportConfig`): the client would load the fragment's normalization, which only the server reads, so Relay RSC does not support this yet."
    )]
    ClientRootedModuleRscField {
        operation_name: OperationDefinitionName,
    },
}
