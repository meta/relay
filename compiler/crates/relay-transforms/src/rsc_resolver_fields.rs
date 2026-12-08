/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

use std::hash::Hasher;
use std::path::MAIN_SEPARATOR;
use std::sync::Arc;

use common::ArgumentName;
use common::Diagnostic;
use common::DiagnosticsResult;
use common::Location;
use common::NamedItem;
use common::WithLocation;
use docblock_shared::RELAY_RSC_VALUE_SCALAR_NAME;
use docblock_shared::SERVER_DIRECTIVE;
use docblock_shared::relay_rsc_component_export_name;
use fnv::FnvHashMap;
use fnv::FnvHasher;
use graphql_ir::Argument;
use graphql_ir::ConstantValue;
use graphql_ir::ExecutableDefinitionName;
use graphql_ir::FragmentDefinition;
use graphql_ir::FragmentDefinitionName;
use graphql_ir::FragmentDefinitionNameMap;
use graphql_ir::FragmentDefinitionNameSet;
use graphql_ir::FragmentSpread;
use graphql_ir::InlineFragment;
use graphql_ir::OperationDefinition;
use graphql_ir::OperationDefinitionName;
use graphql_ir::Program;
use graphql_ir::ScalarField;
use graphql_ir::Selection;
use graphql_ir::Transformed;
use graphql_ir::Transformer;
use graphql_ir::ValidationLevel;
use graphql_ir::Value;
use graphql_ir::VariableDefinition;
use graphql_ir::VariableName;
use graphql_ir::associated_data_impl;
use graphql_ir::build_constant_value;
use graphql_syntax::OperationKind;
use intern::Lookup;
use intern::string_key::Intern;
use intern::string_key::StringKey;
use rustc_hash::FxHashSet;
use schema::Field;
use schema::FieldID;
use schema::SDLSchema;
use schema::Schema;
use schema::Type;
use schema::TypeReference;

use crate::CATCH_DIRECTIVE_NAME;
use crate::CatchTo;
use crate::NO_INLINE_DIRECTIVE_NAME;
use crate::SplitOperationMetadata;
use crate::apply_fragment_arguments::format_local_variable;
use crate::catch_directive::catch_to_with_fallback;
use crate::catch_directive::catchable_node::CatchableNode;
use crate::fragment_prop_name;
use crate::generate_relay_resolvers_model_fragments::get_resolver_source_hash;
use crate::get_resolver_fragment_dependency_name;
use crate::relay_resolvers::RelayResolverMetadata;
use crate::relay_resolvers::ResolverInfo;
use crate::relay_resolvers::ResolverSchemaGenType;
use crate::relay_resolvers::get_resolver_info;
use crate::remove_directive;
use crate::root_variables::InferVariablesVisitor;
use crate::rsc_root_fragment_instances::build_instance;
use crate::rsc_root_fragment_instances::has_instances;
use crate::rsc_root_fragment_instances::instance_name;
use crate::util::get_normalization_operation_name;
use crate::util::pass_through_fragment_variables;
use crate::util::sort_diagnostics_by_source;

/// Compiler-only recipe for one Resolver-authored `RelayRscValue` selection.
#[derive(Clone, Debug, Eq, Hash, PartialEq)]
pub struct RscSeamMetadata {
    pub definition_id: StringKey,
    pub alias: StringKey,
    pub normalization_operation: OperationDefinitionName,
    pub component_module_name: StringKey,
    pub component_export_name: StringKey,
    pub output: RscSeamOutput,
    pub fragment_name: FragmentDefinitionName,
    pub fragment_location: Location,
    pub local_variable_definitions: Vec<VariableDefinition>,
    pub field_variable_definitions: Vec<VariableDefinition>,
    pub component_arguments: Vec<Argument>,
    /// The field's `@catch`, which the Reader applies: the catch transform
    /// runs after the field is lowered.
    pub catch_to: Option<CatchTo>,
    /// The instance of the root fragment that the server operation reads for
    /// this selection's arguments (see `rsc_root_fragment_instances`), whose
    /// split operation is `normalization_operation`.
    pub instance_fragment: Option<FragmentDefinitionName>,
}
associated_data_impl!(RscSeamMetadata);

impl RscSeamMetadata {
    /// Whether `name` is one of the Resolver field's schema arguments.
    pub fn is_public_argument(&self, name: ArgumentName) -> bool {
        self.field_variable_definitions
            .named(VariableName(name.0))
            .is_some()
    }

    /// Whether `name` is a field argument that only the component receives.
    pub fn is_component_argument(&self, name: ArgumentName) -> bool {
        self.is_public_argument(name)
            && self
                .local_variable_definitions
                .named(VariableName(name.0))
                .is_none()
    }

    /// Field arguments that only the component receives, in schema order.
    pub fn component_argument_names(&self) -> impl Iterator<Item = ArgumentName> + '_ {
        self.field_variable_definitions
            .iter()
            .map(|definition| ArgumentName(definition.name.item.0))
            .filter(|name| self.is_component_argument(*name))
    }
}

/// What a lowered Resolver-authored server field produces.
#[derive(Clone, Copy, Debug, Eq, Hash, PartialEq)]
pub enum RscSeamOutput {
    /// A React Server Component rendering (`RelayRscValue`), carried as Flight.
    Flight,
    /// The plain return value of a Resolver whose root fragment is `@server`
    /// (a server value), computed on the server and stored at the same key.
    Value { field: FieldID },
}

/// Returns the complete argument list shared by RSC seam projections and codegen.
pub fn rsc_seam_arguments(spread: &FragmentSpread, seam: &RscSeamMetadata) -> Vec<Argument> {
    let mut variable_definitions = seam.field_variable_definitions.clone();
    for definition in &seam.local_variable_definitions {
        if !variable_definitions
            .iter()
            .any(|existing| existing.name.item == definition.name.item)
        {
            variable_definitions.push(definition.clone());
        }
    }
    variable_definitions
        .iter()
        .map(|definition| {
            spread
                .arguments
                .iter()
                .chain(seam.component_arguments.iter())
                .find(|argument| argument.name.item.0 == definition.name.item.0)
                .cloned()
                .unwrap_or_else(|| Argument {
                    name: WithLocation::new(
                        definition.name.location,
                        ArgumentName(definition.name.item.0),
                    ),
                    value: WithLocation::new(
                        definition.name.location,
                        Value::Constant(
                            definition
                                .default_value
                                .as_ref()
                                .map_or(ConstantValue::Null(), |value| value.item.clone()),
                        ),
                    ),
                })
        })
        .collect()
}

pub(crate) fn lower_rsc_resolver_fields(
    program: &Program,
    base_fragment_names: &FragmentDefinitionNameSet,
    enabled: bool,
    has_dynamic_module_provider: bool,
) -> DiagnosticsResult<Program> {
    let mut transform = RscResolverFieldTransform::new(
        program,
        base_fragment_names,
        enabled,
        has_dynamic_module_provider,
    );
    if enabled {
        validate_rsc_component_exports(&program.schema, &mut transform.errors);
    }
    let mut next_program = transform
        .transform_program(program)
        .replace_or_else(|| program.clone());

    if enabled {
        // The project that owns a root fragment writes its normalization
        // artifact even when none of its own documents selects the field, so
        // that derived projects can import it rather than writing a second one.
        // A root fragment read through instances has none: every selection, in
        // any project, reads the instance for its arguments.
        let root_fragment_names: FragmentDefinitionNameSet = program
            .schema
            .get_fields()
            .filter(|field| is_rsc_seam_field(program, field))
            .filter_map(get_resolver_fragment_dependency_name)
            .collect();
        for fragment_name in root_fragment_names {
            if let Some(fragment) = program.fragment(fragment_name)
                && !transform.split_operations.contains_key(&fragment_name)
                && !transform.has_instances(fragment)
            {
                transform.ensure_split_operation(fragment, fragment_name.into());
            }
        }
    }

    // Each instance a selection reads, built from its root fragment as lowered
    // (see `rsc_root_fragment_instances`), with its split operation.
    let mut instances: Vec<_> = transform.instances.drain().collect();
    instances.sort_unstable_by_key(|(name, _)| *name);
    for (name, (root_name, suffix, parent_documents)) in instances {
        let Some(root) = next_program.fragment(root_name).cloned() else {
            continue;
        };
        let (instance, copies) = build_instance(&next_program, &root, name, suffix);
        let (mut metadata, operation) = split_operation(&instance, root_name);
        metadata.parent_documents = parent_documents;
        for (copy, copy_root) in copies {
            if let Some(copy_root) = copy_root {
                let (mut copy_metadata, copy_operation) = split_operation(&copy, copy_root);
                copy_metadata.parent_documents = metadata.parent_documents.clone();
                transform
                    .split_operations
                    .insert(copy.name.item, (copy_metadata, copy_operation));
            }
            next_program.insert_fragment(Arc::new(copy));
        }
        transform
            .split_operations
            .insert(name, (metadata, operation));
        next_program.insert_fragment(Arc::new(instance));
    }

    let mut split_operations: Vec<_> = transform.split_operations.drain().collect();
    split_operations.sort_unstable_by_key(|(fragment_name, _)| *fragment_name);
    // `Program::operation` scans every operation.
    let mut names: FxHashSet<OperationDefinitionName> = next_program
        .operations()
        .map(|operation| operation.name.item)
        .collect();
    for (_, (metadata, mut operation)) in split_operations {
        operation.directives.push(metadata.into());
        if !names.insert(operation.name.item) {
            transform.errors.push(Diagnostic::error(
                format!(
                    "Relay RSC normalization operation `{}` already exists.",
                    operation.name.item
                ),
                operation.name.location,
            ));
        } else {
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

/// The name a root fragment's own variable has in the root fragment's split
/// operation, and in the arguments a server operation passes it.
pub fn rsc_root_variable_name(fragment_name: FragmentDefinitionName, name: StringKey) -> StringKey {
    format_local_variable(fragment_name, name)
}

/// The split operation that normalizes `fragment`: a root fragment, or an
/// instance of root fragment `root` (see `rsc_root_fragment_instances`). Its
/// variables are named with `root`'s prefix (see `rsc_root_variable_name`).
/// The caller adds its parent documents.
fn split_operation(
    fragment: &FragmentDefinition,
    root: FragmentDefinitionName,
) -> (SplitOperationMetadata, OperationDefinition) {
    // The root fragment's own variables are prefixed in its split operation,
    // so they cannot shadow an operation variable read by a fragment it
    // spreads (a client fragment it hands off).
    let (variable_definitions, arguments) = pass_through_fragment_variables(fragment, |name| {
        VariableName(rsc_root_variable_name(root, name.0))
    });
    (
        SplitOperationMetadata {
            derived_from: Some(fragment.name.item),
            location: fragment.name.location,
            parent_documents: FxHashSet::default(),
            raw_response_type_generation_mode: None,
        },
        OperationDefinition {
            name: WithLocation::new(
                fragment.name.location,
                OperationDefinitionName(
                    get_normalization_operation_name(fragment.name.item.0).intern(),
                ),
            ),
            type_: fragment.type_condition,
            kind: OperationKind::Query,
            variable_definitions: variable_definitions
                .into_iter()
                .map(|definition| VariableDefinition {
                    default_value: None,
                    ..definition
                })
                .collect(),
            directives: Vec::new(),
            selections: vec![Selection::FragmentSpread(Arc::new(FragmentSpread {
                fragment: fragment.name,
                arguments,
                directives: Vec::new(),
                signature: Some(fragment.into()),
            }))],
        },
    )
}

/// The prop an RSC component receives its root fragment under. Projects without
/// the `Module_propName` naming convention may use the whole fragment name.
pub fn rsc_fragment_prop_name(fragment_name: FragmentDefinitionName) -> StringKey {
    fragment_prop_name(fragment_name).unwrap_or(fragment_name.0)
}

/// Two Resolvers mapped to one component export would silently share it, and
/// its signature artifact (a root fragment lives in its Resolver's module), so
/// every RSC field in the schema is compared, not only the selected ones. An
/// interface field and its copies on implementing types are one Resolver: they
/// compare by source hash, not by field.
fn validate_rsc_component_exports(schema: &SDLSchema, errors: &mut Vec<Diagnostic>) {
    let mut exports = FnvHashMap::default();
    for field in schema.get_fields() {
        let is_rsc_value = field
            .type_
            .inner()
            .get_scalar_id()
            .is_some_and(|scalar_id| {
                schema.scalar(scalar_id).name.item == *RELAY_RSC_VALUE_SCALAR_NAME
            });
        if !is_rsc_value {
            continue;
        }
        let (Some(source_hash), Some(Ok(resolver_info))) = (
            get_resolver_source_hash(field),
            get_resolver_info(schema, field, field.name.location),
        ) else {
            continue;
        };
        let Some(component_export_name) = resolver_info.import_name else {
            continue;
        };
        let (previous_hash, previous_field) = *exports
            .entry((resolver_info.import_path, component_export_name))
            .or_insert((source_hash, field.name.item));
        if previous_hash != source_hash {
            errors.push(Diagnostic::error(
                format!(
                    "The RSC fields `{previous_field}` and `{}` both map to the component export `{component_export_name}` of `{}`.",
                    field.name.item, resolver_info.import_path
                ),
                field.name.location,
            ));
        }
    }
}

struct RscResolverFieldTransform<'program> {
    program: &'program Program,
    base_fragment_names: &'program FragmentDefinitionNameSet,
    enabled: bool,
    has_dynamic_module_provider: bool,
    document_name: Option<ExecutableDefinitionName>,
    root_variables: InferVariablesVisitor<'program>,
    split_operations: FragmentDefinitionNameMap<(SplitOperationMetadata, OperationDefinition)>,
    // Root fragments read through instances, and the instances selected, with
    // their root fragment, suffix and parent documents.
    has_instances: FragmentDefinitionNameMap<bool>,
    instances: FragmentDefinitionNameMap<(
        FragmentDefinitionName,
        StringKey,
        FxHashSet<ExecutableDefinitionName>,
    )>,
    errors: Vec<Diagnostic>,
}

impl<'program> RscResolverFieldTransform<'program> {
    fn new(
        program: &'program Program,
        base_fragment_names: &'program FragmentDefinitionNameSet,
        enabled: bool,
        has_dynamic_module_provider: bool,
    ) -> Self {
        Self {
            program,
            base_fragment_names,
            enabled,
            has_dynamic_module_provider,
            document_name: None,
            root_variables: InferVariablesVisitor::new_server_read(program),
            split_operations: Default::default(),
            has_instances: Default::default(),
            instances: Default::default(),
            errors: Vec::new(),
        }
    }

    fn is_rsc_field(&self, field: &ScalarField) -> bool {
        is_rsc_seam_field(
            self.program,
            self.program.schema.field(field.definition.item),
        )
    }

    fn open_rsc_field(
        &mut self,
        field: &ScalarField,
        resolver_info: ResolverInfo,
    ) -> Transformed<Selection> {
        let schema_field = self.program.schema.field(field.definition.item);
        let field_name = schema_field.name.item;
        let output = if is_rsc_value_field(&self.program.schema, schema_field) {
            RscSeamOutput::Flight
        } else {
            RscSeamOutput::Value {
                field: field.definition.item,
            }
        };
        if !self.enabled {
            self.error(
                "A `RelayRscValue` field requires the `enable_relay_rsc` feature flag.",
                field.definition.location,
            );
            return Transformed::Keep;
        }
        if output == RscSeamOutput::Flight
            && !matches!(
                schema_field.type_,
                TypeReference::Named(Type::Scalar(scalar_id))
                    if self.program.schema.scalar(scalar_id).name.item
                        == *RELAY_RSC_VALUE_SCALAR_NAME
            )
        {
            self.error(
                "A Resolver-authored RSC field must have the exact nullable scalar type `RelayRscValue`.",
                field.definition.location,
            );
            return Transformed::Keep;
        }
        if !self.has_dynamic_module_provider {
            self.error(
                "A `RelayRscValue` field requires a configured dynamic module provider.",
                field.definition.location,
            );
            return Transformed::Keep;
        }
        if let Some(directive) = field
            .directives
            .iter()
            .find(|directive| directive.name.item != *CATCH_DIRECTIVE_NAME)
        {
            self.error(
                "Resolver-authored RSC fields support no selection directive other than `@catch`.",
                directive.name.location,
            );
            return Transformed::Keep;
        }
        let catch_to = match field.catch_metadata() {
            Ok(catch) => catch.map(|catch| catch_to_with_fallback(catch.to)),
            Err(diagnostic) => {
                self.errors.push(diagnostic);
                return Transformed::Keep;
            }
        };
        let Some(fragment_name) = resolver_info.fragment_name else {
            self.error(
                "A Resolver-authored RSC field must declare a singular `@rootFragment`.",
                field.definition.location,
            );
            return Transformed::Keep;
        };
        let Some(component_export_name) = resolver_info.import_name else {
            self.error(
                "A Resolver-authored RSC field must use a named export matching the field name.",
                field.definition.location,
            );
            return Transformed::Keep;
        };
        if resolver_info.live
            || resolver_info.return_fragment.is_some()
            || !matches!(
                resolver_info.resolver_type,
                ResolverSchemaGenType::ResolverModule
            )
        {
            self.error(
                "A Resolver-authored RSC field cannot be live, a `@returnFragment` Resolver, or a property lookup.",
                field.definition.location,
            );
            return Transformed::Keep;
        }
        let Some(expected_export_name) = (match output {
            RscSeamOutput::Flight => relay_rsc_component_export_name(field_name.lookup()),
            RscSeamOutput::Value { .. } => Some(component_export_name.lookup().to_owned()),
        }) else {
            self.error(
                format!(
                    "The RSC field `{field_name}` does not produce a valid PascalCase component export starting with a letter."
                ),
                field.definition.location,
            );
            return Transformed::Keep;
        };
        if component_export_name.lookup() != expected_export_name {
            self.error(
                format!(
                    "The RSC field `{field_name}` must be exported by a component named `{expected_export_name}`, its field name in PascalCase."
                ),
                field.definition.location,
            );
            return Transformed::Keep;
        }
        let Some(fragment) = self.program.fragment(fragment_name) else {
            self.error(
                format!("A Resolver-authored RSC field references missing root fragment `{fragment_name}`."),
                field.definition.location,
            );
            return Transformed::Keep;
        };
        if fragment.directives.named(*SERVER_DIRECTIVE).is_none() {
            self.error(
                format!("Resolver-authored RSC root fragment `{fragment_name}` must be marked `@server`."),
                fragment.name.location,
            );
            return Transformed::Keep;
        }
        if fragment
            .directives
            .named(*NO_INLINE_DIRECTIVE_NAME)
            .is_some()
        {
            self.error(
                format!(
                    "Resolver-authored RSC root fragment `{fragment_name}` cannot use `@no_inline`."
                ),
                fragment.name.location,
            );
            return Transformed::Keep;
        }
        let mut root_variables: Vec<_> = self
            .root_variables
            .infer_fragment_variables(fragment)
            .into_keys()
            .map(|name| format!("${name}"))
            .collect();
        if !root_variables.is_empty() {
            root_variables.sort();
            self.error(
                format!(
                    "Resolver-authored RSC root fragment `{fragment_name}` cannot read free root variables ({}); declare public field and fragment arguments instead.",
                    root_variables.join(", ")
                ),
                fragment.name.location,
            );
            return Transformed::Keep;
        }

        // A component receives its root fragment as a prop; a server value
        // function receives it positionally.
        if output == RscSeamOutput::Flight {
            let fragment_prop_name = rsc_fragment_prop_name(fragment_name);
            if fragment_prop_name.lookup().is_empty() {
                self.error(
                    format!(
                        "Resolver-authored RSC root fragment `{fragment_name}` derives an empty component prop name."
                    ),
                    fragment.name.location,
                );
                return Transformed::Keep;
            }
            // `args` carries the field arguments; React strips `key` and `ref`.
            if matches!(fragment_prop_name.lookup(), "args" | "key" | "ref") {
                self.error(
                    format!(
                        "Resolver-authored RSC root fragment `{fragment_name}` derives the reserved component prop name `{fragment_prop_name}`."
                    ),
                    fragment.name.location,
                );
                return Transformed::Keep;
            }
        }

        let (fragment_arguments, component_arguments): (Vec<_>, Vec<_>) =
            field.arguments.iter().cloned().partition(|argument| {
                fragment
                    .variable_definitions
                    .named(VariableName(argument.name.item.0))
                    .is_some()
            });
        let field_variable_definitions: DiagnosticsResult<Vec<_>> = schema_field
            .arguments
            .iter()
            .map(|argument| {
                let default_value = argument
                    .default_value
                    .as_ref()
                    .map(|default_value| {
                        build_constant_value(
                            self.program.schema.as_ref(),
                            default_value,
                            &argument.type_,
                            argument.name.location,
                            ValidationLevel::Strict,
                        )
                        .map(|value| {
                            WithLocation::from_span(
                                argument.name.location.source_location(),
                                default_value.span(),
                                value,
                            )
                        })
                    })
                    .transpose()?;
                Ok(VariableDefinition {
                    name: WithLocation::new(
                        argument.name.location,
                        VariableName(argument.name.item.0),
                    ),
                    type_: argument.type_.clone(),
                    default_value,
                    directives: Vec::new(),
                })
            })
            .collect();
        let field_variable_definitions = match field_variable_definitions {
            Ok(definitions) => definitions,
            Err(mut diagnostics) => {
                self.errors.append(&mut diagnostics);
                return Transformed::Keep;
            }
        };
        let alias = field.alias.map_or(field_name, |alias| alias.item);
        let normalization_operation =
            OperationDefinitionName(get_normalization_operation_name(fragment_name.0).intern());
        let definition_id = rsc_definition_id(
            fragment_name,
            resolver_info.import_path,
            component_export_name,
        );
        let mut metadata = RscSeamMetadata {
            definition_id,
            alias,
            normalization_operation,
            component_module_name: resolver_info.import_path,
            component_export_name,
            output,
            fragment_name,
            fragment_location: fragment.name.location,
            local_variable_definitions: fragment.variable_definitions.clone(),
            field_variable_definitions,
            component_arguments,
            catch_to,
            instance_fragment: None,
        };
        let mut spread = FragmentSpread {
            fragment: fragment.name,
            arguments: fragment_arguments,
            directives: Vec::new(),
            signature: Some(fragment.as_ref().into()),
        };
        // The root fragment reads what the query text binds, which the handler
        // and the Reader bind too: an omitted argument's field default (over
        // the root fragment's own), and for a null literal the root fragment's
        // default, or null when it has none. A root variable nothing binds
        // (such as a provided variable) is left unbound. Its split operation
        // has no defaults, so a variable bound to null stays null in the
        // normalization, as in the request.
        let passed: Vec<ArgumentName> = spread
            .arguments
            .iter()
            .map(|argument| argument.name.item)
            .collect();
        spread.arguments = rsc_seam_arguments(&spread, &metadata)
            .into_iter()
            .filter_map(|argument| {
                let definition = fragment
                    .variable_definitions
                    .named(VariableName(argument.name.item.0))?;
                match (&argument.value.item, &definition.default_value) {
                    (Value::Constant(ConstantValue::Null()), Some(default)) => Some(Argument {
                        value: WithLocation::new(
                            default.location,
                            Value::Constant(default.item.clone()),
                        ),
                        ..argument
                    }),
                    (Value::Constant(ConstantValue::Null()), None)
                        if !passed.contains(&argument.name.item) =>
                    {
                        None
                    }
                    _ => Some(argument),
                }
            })
            .collect();
        if self.has_instances(fragment) {
            let (name, suffix) =
                instance_name(&self.program.schema, fragment.name.item, &spread.arguments);
            metadata.normalization_operation =
                OperationDefinitionName(get_normalization_operation_name(name.0).intern());
            metadata.instance_fragment = Some(name);
            self.instances
                .entry(name)
                .or_insert_with(|| (fragment.name.item, suffix, FxHashSet::default()))
                .2
                .insert(
                    self.document_name
                        .expect("An RSC field is transformed inside a document."),
                );
        } else {
            self.ensure_split_operation(
                fragment,
                self.document_name
                    .expect("An RSC field is transformed inside a document."),
            );
        }
        spread.directives.push(metadata.into());
        Transformed::Replace(Selection::InlineFragment(Arc::new(InlineFragment {
            type_condition: Some(fragment.type_condition),
            directives: Vec::new(),
            selections: vec![Selection::FragmentSpread(Arc::new(spread))],
            spread_location: field.definition.location,
        })))
    }

    fn has_instances(&mut self, fragment: &FragmentDefinition) -> bool {
        let program = self.program;
        *self
            .has_instances
            .entry(fragment.name.item)
            .or_insert_with(|| has_instances(program, fragment))
    }

    fn ensure_split_operation(
        &mut self,
        fragment: &FragmentDefinition,
        document_name: ExecutableDefinitionName,
    ) -> OperationDefinitionName {
        let normalization_operation = OperationDefinitionName(
            get_normalization_operation_name(fragment.name.item.0).intern(),
        );
        if self.base_fragment_names.contains(&fragment.name.item) {
            // The base project writes its root fragment's normalization artifact.
            return normalization_operation;
        }
        let (metadata, _) = self
            .split_operations
            .entry(fragment.name.item)
            .or_insert_with(|| split_operation(fragment, fragment.name.item));
        metadata.parent_documents.insert(document_name);
        normalization_operation
    }

    fn error(&mut self, message: impl Into<String>, location: Location) {
        self.errors
            .push(Diagnostic::error(message.into(), location));
    }
}

impl Transformer<'_> for RscResolverFieldTransform<'_> {
    const NAME: &'static str = "RscResolverFieldTransform";
    const VISIT_ARGUMENTS: bool = false;
    const VISIT_DIRECTIVES: bool = false;

    fn transform_operation(
        &mut self,
        operation: &OperationDefinition,
    ) -> Transformed<OperationDefinition> {
        self.document_name = Some(operation.name.item.into());
        self.default_transform_operation(operation)
    }

    fn transform_fragment(
        &mut self,
        fragment: &FragmentDefinition,
    ) -> Transformed<FragmentDefinition> {
        self.document_name = Some(fragment.name.item.into());
        self.default_transform_fragment(fragment)
    }

    fn transform_scalar_field(&mut self, field: &ScalarField) -> Transformed<Selection> {
        if !self.is_rsc_field(field) {
            return Transformed::Keep;
        }
        match get_resolver_info(
            self.program.schema.as_ref(),
            self.program.schema.field(field.definition.item),
            field.definition.location,
        ) {
            Some(Ok(resolver_info)) => self.open_rsc_field(field, resolver_info),
            Some(Err(mut diagnostics)) => {
                self.errors.append(&mut diagnostics);
                Transformed::Keep
            }
            None => {
                self.error(
                    "A `RelayRscValue` field must be backed by an `@relayField` Resolver definition.",
                    field.definition.location,
                );
                Transformed::Keep
            }
        }
    }
}

/// Types each server value as its schema field, with no import of its
/// resolver, whose module runs only on the server.
pub fn type_server_values_as_fields(program: &Program) -> Program {
    struct ServerValueTypes<'program>(&'program Program);
    impl Transformer<'_> for ServerValueTypes<'_> {
        const NAME: &'static str = "ServerValueTypes";
        const VISIT_ARGUMENTS: bool = false;
        const VISIT_DIRECTIVES: bool = false;

        // The Resolver transform reads a Resolver's root fragment with a
        // spread, which this replaces with the field itself.
        fn transform_fragment_spread(&mut self, spread: &FragmentSpread) -> Transformed<Selection> {
            let Some(resolver) = RelayResolverMetadata::find(&spread.directives) else {
                return Transformed::Keep;
            };
            if !is_server_value_field(self.0, resolver.field(&self.0.schema)) {
                return Transformed::Keep;
            }
            Transformed::Replace(Selection::ScalarField(Arc::new(ScalarField {
                alias: resolver.field_alias.map(WithLocation::generated),
                definition: WithLocation::new(spread.fragment.location, resolver.field_id),
                arguments: resolver.field_arguments.clone(),
                directives: remove_directive(
                    &spread.directives,
                    RelayResolverMetadata::directive_name(),
                ),
            })))
        }
    }
    ServerValueTypes(program)
        .transform_program(program)
        .replace_or_else(|| program.clone())
}

/// A field the server writes through an RSC seam: an RSC rendering
/// (`RelayRscValue`), or a server value (W01: a Resolver whose root fragment is
/// `@server`, whose plain return value is computed on the server).
pub(crate) fn is_rsc_seam_field(program: &Program, field: &Field) -> bool {
    is_rsc_value_field(&program.schema, field) || is_server_value_field(program, field)
}

/// A server value: a scalar or enum Resolver whose root fragment is `@server`.
pub fn is_server_value_field(program: &Program, field: &Field) -> bool {
    !is_rsc_value_field(&program.schema, field)
        && (field.type_.inner().is_scalar() || field.type_.inner().is_enum())
        && get_resolver_fragment_dependency_name(field)
            .and_then(|name| program.fragment(name))
            .is_some_and(|fragment| fragment.directives.named(*SERVER_DIRECTIVE).is_some())
}

pub(crate) fn is_rsc_value_field(schema: &SDLSchema, field: &Field) -> bool {
    field
        .type_
        .inner()
        .get_scalar_id()
        .is_some_and(|scalar_id| schema.scalar(scalar_id).name.item == *RELAY_RSC_VALUE_SCALAR_NAME)
}

fn rsc_definition_id(
    fragment_name: FragmentDefinitionName,
    component_module_name: StringKey,
    component_export_name: StringKey,
) -> StringKey {
    // The module name is a source path; normalize separators so the ID (and
    // the artifacts that embed it) is the same on every platform.
    let component_module_name = component_module_name.lookup().replace(MAIN_SEPARATOR, "/");
    let mut hasher = FnvHasher::default();
    for value in [fragment_name.0.lookup(), &component_module_name] {
        hasher.write(value.as_bytes());
        hasher.write_u8(0);
    }
    hasher.write(component_export_name.lookup().as_bytes());
    format!("{:016x}", hasher.finish()).intern()
}
