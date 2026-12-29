/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#![deny(warnings)]
#![deny(rust_2018_idioms)]
#![deny(clippy::all)]

mod flow;
mod flow_jsdoc;
mod javascript;
mod type_selection;
mod typegen_state;
mod typescript;
mod visit;
mod write;
mod writer;

use std::sync::LazyLock;

use ::intern::string_key::Intern;
use ::intern::string_key::StringKey;
use common::DirectiveName;
use common::NamedItem;
use common::ScalarName;
use common::WithLocation;
use graphql_ir::FragmentDefinition;
use graphql_ir::OperationDefinition;
use relay_config::ProjectConfig;
pub use relay_config::TypegenConfig;
pub use relay_config::TypegenLanguage;
use relay_transforms::UPDATABLE_DIRECTIVE;
use schema::Field;
use schema::SDLSchema;
pub use typegen_state::FragmentLocations;
pub use write::has_raw_response_type_directive;
use write::write_fragment_type_exports_section;
use write::write_operation_type_exports_section;
use write::write_rsc_resolver_signature_type_assertion;
use write::write_split_operation_type_exports_section;
use write::write_validator_function;
use writer::new_writer_from_config;

static RELAY_RUNTIME: &str = "relay-runtime";
static LOCAL_3D_PAYLOAD: &str = "Local3DPayload";
static VALIDATOR_EXPORT_NAME: &str = "validate";
static LIVE_RESOLVERS_LIVE_STATE: &str = "LiveState";

static KEY_CLIENTID: LazyLock<StringKey> = LazyLock::new(|| "__id".intern());
pub(crate) static KEY_DATA: LazyLock<StringKey> = LazyLock::new(|| "$data".intern());
static KEY_FRAGMENT_SPREADS: LazyLock<StringKey> = LazyLock::new(|| "$fragmentSpreads".intern());
static KEY_UPDATABLE_FRAGMENT_SPREADS: LazyLock<StringKey> =
    LazyLock::new(|| "$updatableFragmentSpreads".intern());
pub(crate) static KEY_SERVER_FRAGMENT: LazyLock<StringKey> =
    LazyLock::new(|| "$serverFragment".intern());
pub(crate) static KEY_SERVER_OPERATION: LazyLock<StringKey> =
    LazyLock::new(|| "$serverOperation".intern());
pub(crate) static KEY_FRAGMENT_TYPE: LazyLock<StringKey> =
    LazyLock::new(|| "$fragmentType".intern());
static FRAGMENT_PROP_NAME: LazyLock<StringKey> = LazyLock::new(|| "__fragmentPropName".intern());
static FUTURE_ENUM_VALUE: LazyLock<StringKey> = LazyLock::new(|| "%future added value".intern());
static JS_FIELD_NAME: LazyLock<StringKey> = LazyLock::new(|| "js".intern());
static KEY_RAW_RESPONSE: LazyLock<StringKey> = LazyLock::new(|| "rawResponse".intern());
static KEY_TYPENAME: LazyLock<StringKey> = LazyLock::new(|| "__typename".intern());
static KEY_DATA_ID: LazyLock<StringKey> = LazyLock::new(|| "DataID".intern());
static MODULE_COMPONENT: LazyLock<StringKey> = LazyLock::new(|| "__module_component".intern());
static RAW_RESPONSE_TYPE_DIRECTIVE_NAME: LazyLock<DirectiveName> =
    LazyLock::new(|| DirectiveName("raw_response_type".intern()));
static RESPONSE: LazyLock<StringKey> = LazyLock::new(|| "response".intern());
static TYPE_BOOLEAN: LazyLock<ScalarName> = LazyLock::new(|| ScalarName("Boolean".intern()));
static TYPE_FLOAT: LazyLock<ScalarName> = LazyLock::new(|| ScalarName("Float".intern()));
static TYPE_ID: LazyLock<ScalarName> = LazyLock::new(|| ScalarName("ID".intern()));
static TYPE_INT: LazyLock<ScalarName> = LazyLock::new(|| ScalarName("Int".intern()));
static TYPE_STRING: LazyLock<ScalarName> = LazyLock::new(|| ScalarName("String".intern()));
static VARIABLES: LazyLock<StringKey> = LazyLock::new(|| "variables".intern());
static RESULT_TYPE_NAME: LazyLock<StringKey> = LazyLock::new(|| "Result".intern());
static LIVE_STATE_TYPE: LazyLock<StringKey> = LazyLock::new(|| "LiveState".intern());

/// Determines whether a generated data type is "unmasked", which controls whether
/// the generated AST objects are exact (e.g. `{ foo: Foo }`) or inexact
/// (e.g. `{ foo: Foo, ... }`).
///
/// The $data type of a fragment definition with the `@relay(mask: false)` directive
/// is unmasked, i.e. inexact. Fragments without this directive and queries are
/// masked, i.e. exact.
///
/// # Why?
///
/// * An unmasked fragment definition is meant to be used with an unmasked fragment
///   spread, though this is not enforced.
/// * An unmasked fragment spread "inlines" the child type into the parent type.
///   This occurs in the transforms pipeline, before hitting the typegen.
/// * An unmasked child fragment can be spread in multiple different fragments.
/// * Functions/components that accept a read-out unmasked fragment will receive
///   an object with the child fragment's fields and the parent fragment's fields.
/// * These parent fields can vary, depending on where the child fragment was spread.
/// * So, the type of the child fragment must be inexact, to account for the fact
///   that we don't know the parent's fields.
/// * We could theoretically emit exact types for children that are only spread in
///   a single parent, which itself is non-masked, as in those cases, we would know
///   all of the fields that are present. However, we do not want to do this, as we
///   do not want the child component to depend (even implicitly or accidentally) on
///   the fields selected by the parent.
/// * Obviously, unmasked child fragments do receive their parents fields, hence
///   `@relay(mask: false)` is discouraged in favor of `@inline`.
#[derive(Copy, Clone, Eq, PartialEq)]
pub(crate) enum MaskStatus {
    Unmasked,
    Masked,
}

pub fn generate_fragment_type_exports_section_from_extra_artifact(
    fragment_definition: &FragmentDefinition,
    schema: &SDLSchema,
    project_config: &ProjectConfig,
    fragment_locations: &FragmentLocations,
) -> String {
    generate_fragment_type_exports_section_impl(
        fragment_definition,
        schema,
        project_config,
        fragment_locations,
        true,
    )
}

pub fn generate_fragment_type_exports_section(
    fragment_definition: &FragmentDefinition,
    schema: &SDLSchema,
    project_config: &ProjectConfig,
    fragment_locations: &FragmentLocations,
) -> String {
    generate_fragment_type_exports_section_impl(
        fragment_definition,
        schema,
        project_config,
        fragment_locations,
        false,
    )
}

fn generate_fragment_type_exports_section_impl(
    fragment_definition: &FragmentDefinition,
    schema: &SDLSchema,
    project_config: &ProjectConfig,
    fragment_locations: &FragmentLocations,
    is_extra_artifact_branch_module: bool,
) -> String {
    let typegen_context = TypegenContext::new(
        schema,
        project_config,
        fragment_definition
            .directives
            .named(*UPDATABLE_DIRECTIVE)
            .is_some(),
        fragment_definition.name.map(|x| x.0),
        fragment_locations,
        TypegenOptions {
            no_optional_fields_in_raw_response_type: false,
            is_extra_artifact_branch_module,
        },
    );
    let use_flow_jsdoc = project_config.use_flow_jsdoc_types(fragment_definition.name.item.0);
    let mut writer = new_writer_from_config(&project_config.typegen_config, use_flow_jsdoc);
    write_fragment_type_exports_section(&typegen_context, fragment_definition, &mut writer)
        .unwrap();
    writer.into_string()
}

pub fn generate_named_validator_export(
    fragment_definition: &FragmentDefinition,
    schema: &SDLSchema,
    project_config: &ProjectConfig,
    fragment_locations: &FragmentLocations,
) -> String {
    let typegen_context = TypegenContext::new(
        schema,
        project_config,
        fragment_definition
            .directives
            .named(*UPDATABLE_DIRECTIVE)
            .is_some(),
        fragment_definition.name.map(|x| x.0),
        fragment_locations,
        TypegenOptions {
            no_optional_fields_in_raw_response_type: false,
            is_extra_artifact_branch_module: false,
        },
    );
    let use_flow_jsdoc = project_config.use_flow_jsdoc_types(fragment_definition.name.item.0);
    let mut writer = new_writer_from_config(&project_config.typegen_config, use_flow_jsdoc);
    write_validator_function(
        &typegen_context,
        fragment_definition,
        &mut writer,
        use_flow_jsdoc,
    )
    .unwrap();
    let validator_function_body = writer.into_string();

    if use_flow_jsdoc {
        if project_config.typegen_config.eager_es_modules {
            validator_function_body
        } else {
            format!(
                "{validator_function_body}\nmodule.exports.{VALIDATOR_EXPORT_NAME} = {VALIDATOR_EXPORT_NAME};"
            )
        }
    } else if project_config.typegen_config.eager_es_modules {
        format!("export {validator_function_body}")
    } else {
        format!("module.exports.{VALIDATOR_EXPORT_NAME} = {validator_function_body};")
    }
}

pub fn generate_operation_type_exports_section(
    typegen_operation: &OperationDefinition,
    normalization_operation: &OperationDefinition,
    schema: &SDLSchema,
    project_config: &ProjectConfig,
    fragment_locations: &FragmentLocations,
    maybe_provided_variables: Option<String>,
) -> String {
    let typegen_context = TypegenContext::new(
        schema,
        project_config,
        typegen_operation
            .directives
            .named(*UPDATABLE_DIRECTIVE)
            .is_some(),
        WithLocation::new(
            typegen_operation.name.location,
            typegen_operation.name.item.0,
        ),
        fragment_locations,
        TypegenOptions {
            no_optional_fields_in_raw_response_type: false,
            is_extra_artifact_branch_module: false,
        },
    );
    let use_flow_jsdoc = project_config.use_flow_jsdoc_types(normalization_operation.name.item.0);
    let mut writer = new_writer_from_config(&project_config.typegen_config, use_flow_jsdoc);
    write_operation_type_exports_section(
        &typegen_context,
        typegen_operation,
        normalization_operation,
        &mut writer,
        maybe_provided_variables,
        use_flow_jsdoc,
    )
    .unwrap();
    writer.into_string()
}

pub fn generate_split_operation_type_exports_section(
    typegen_operation: &OperationDefinition,
    normalization_operation: &OperationDefinition,
    schema: &SDLSchema,
    project_config: &ProjectConfig,
    fragment_locations: &FragmentLocations,
    no_optional_fields_in_raw_response_type: bool,
) -> String {
    let typegen_context = TypegenContext::new(
        schema,
        project_config,
        typegen_operation
            .directives
            .named(*UPDATABLE_DIRECTIVE)
            .is_some(),
        WithLocation::new(
            typegen_operation.name.location,
            typegen_operation.name.item.0,
        ),
        fragment_locations,
        TypegenOptions {
            no_optional_fields_in_raw_response_type,
            is_extra_artifact_branch_module: false,
        },
    );
    let use_flow_jsdoc = project_config.use_flow_jsdoc_types(normalization_operation.name.item.0);
    let mut writer = new_writer_from_config(&project_config.typegen_config, use_flow_jsdoc);

    write_split_operation_type_exports_section(
        &typegen_context,
        typegen_operation,
        normalization_operation,
        &mut writer,
    )
    .unwrap();
    writer.into_string()
}

/// Inputs for a typecheck-only assertion of a Resolver-authored RSC component.
pub struct RscResolverSignatureTypeAssertionParams<'a> {
    pub signature_definition: WithLocation<StringKey>,
    pub schema_field: &'a Field,
    pub root_fragment: &'a FragmentDefinition,
    pub component_import_path: StringKey,
    pub component_export_name: StringKey,
    pub schema: &'a SDLSchema,
    pub project_config: &'a ProjectConfig,
    pub fragment_locations: &'a FragmentLocations,
    /// A server value's resolver, rather than an RSC component.
    pub server_value: bool,
}

/// Generates erased types that check a Resolver-authored RSC component's signature.
pub fn generate_rsc_resolver_signature_type_assertion_section(
    params: RscResolverSignatureTypeAssertionParams<'_>,
) -> String {
    if params.project_config.typegen_config.language == TypegenLanguage::JavaScript
        || params.project_config.relay_rsc_capabilities().is_none()
    {
        return String::new();
    }

    let typegen_context = TypegenContext::new(
        params.schema,
        params.project_config,
        false,
        params.signature_definition,
        params.fragment_locations,
        TypegenOptions {
            no_optional_fields_in_raw_response_type: false,
            is_extra_artifact_branch_module: false,
        },
    );
    let mut writer = new_writer_from_config(&params.project_config.typegen_config, false);
    write_rsc_resolver_signature_type_assertion(&typegen_context, &params, &mut writer)
        .expect("writing an RSC Resolver signature assertion should not fail");
    writer.into_string()
}

/// An immutable grab bag of configuration, etc. for type generation.
/// A new `TypegenContext` is created for each operation, fragment, and so on.
struct TypegenContext<'a> {
    schema: &'a SDLSchema,
    project_config: &'a ProjectConfig,
    fragment_locations: &'a FragmentLocations,
    has_unified_output: bool,
    generating_updatable_types: bool,
    definition_source_location: WithLocation<StringKey>,
    typegen_options: TypegenOptions,
}

impl<'a> TypegenContext<'a> {
    fn new(
        schema: &'a SDLSchema,
        project_config: &'a ProjectConfig,
        generating_updatable_types: bool,
        definition_source_location: WithLocation<StringKey>,
        fragment_locations: &'a FragmentLocations,
        typegen_options: TypegenOptions,
    ) -> Self {
        Self {
            schema,
            project_config,
            fragment_locations,
            has_unified_output: project_config.output.is_some(),
            generating_updatable_types,
            definition_source_location,
            typegen_options,
        }
    }
}

struct TypegenOptions {
    // All keys in raw response should be required
    no_optional_fields_in_raw_response_type: bool,
    // Some extra artifacts require special type generation
    is_extra_artifact_branch_module: bool,
}
