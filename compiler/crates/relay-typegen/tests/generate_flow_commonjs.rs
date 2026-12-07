/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

//! Flow typegen fixtures for `JsModuleFormat::CommonJS`.
//!
//! Fixtures whose file name starts with `unified-` are compiled with a project
//! `output` directory (unified output). All others use `output: None`, so
//! artifacts are written next to their source in `__generated__/`.

use std::path::PathBuf;
use std::sync::Arc;

use common::ConsoleLogger;
use common::FeatureFlag;
use common::FeatureFlags;
use common::SourceLocationKey;
use fixture_tests::Fixture;
use graphql_ir::OperationDefinitionName;
use graphql_ir::Program;
use graphql_ir::build_ir_in_relay_mode;
use graphql_syntax::parse_executable;
use graphql_test_helpers::diagnostics_to_sorted_string;
use relay_codegen::JsModuleFormat;
use relay_codegen::print_provided_variables;
use relay_config::ProjectConfig;
use relay_config::ProjectName;
use relay_test_schema::get_test_schema;
use relay_transforms::apply_transforms;
use relay_typegen::FragmentLocations;
use relay_typegen::TypegenConfig;
use relay_typegen::TypegenLanguage;

pub async fn transform_fixture(fixture: &Fixture<'_>) -> Result<String, String> {
    let source = fixture.content;
    let schema = get_test_schema();

    // A real nested path so that artifacts resolve to `src/components/__generated__/`.
    let source_location =
        SourceLocationKey::standalone(&format!("src/components/{}", fixture.file_name));
    let ast = parse_executable(source, source_location)
        .map_err(|diagnostics| diagnostics_to_sorted_string(source, &diagnostics))?;
    let feature_flags = FeatureFlags {
        enable_typename_discriminated_unions: FeatureFlag::Enabled,
        ..Default::default()
    };
    let ir = build_ir_in_relay_mode(&schema, &ast.definitions, &feature_flags)
        .map_err(|diagnostics| diagnostics_to_sorted_string(source, &diagnostics))?;
    let program = Program::from_definitions(Arc::clone(&schema), ir);

    let project_config = ProjectConfig {
        name: ProjectName::default(),
        js_module_format: JsModuleFormat::CommonJS,
        output: fixture
            .file_name
            .starts_with("unified-")
            .then(|| PathBuf::from("src/generated")),
        feature_flags: Arc::new(feature_flags),
        typegen_config: TypegenConfig {
            language: TypegenLanguage::Flow,
            ..Default::default()
        },
        ..Default::default()
    };

    let programs = apply_transforms(
        &project_config,
        Arc::new(program),
        Default::default(),
        Arc::new(ConsoleLogger),
        None,
        None,
        vec![],
    )
    .map_err(|diagnostics| diagnostics_to_sorted_string(source, &diagnostics))?;

    let fragment_locations = FragmentLocations::new(programs.typegen.fragments());
    let mut operations: Vec<_> = programs.typegen.operations().collect();
    operations.sort_by_key(|op| op.name.item.0);
    let operation_strings = operations.into_iter().map(|typegen_operation| {
        let normalization_operation = programs
            .normalization
            .operation(OperationDefinitionName(typegen_operation.name.item.0))
            .unwrap();
        relay_typegen::generate_operation_type_exports_section(
            typegen_operation,
            normalization_operation,
            &schema,
            &project_config,
            &fragment_locations,
            print_provided_variables(&schema, normalization_operation, &project_config),
        )
    });

    let mut fragments: Vec<_> = programs.typegen.fragments().collect();
    fragments.sort_by_key(|frag| frag.name.item);
    let fragment_strings = fragments.into_iter().map(|frag| {
        relay_typegen::generate_fragment_type_exports_section(
            frag,
            &schema,
            &project_config,
            &fragment_locations,
        )
    });

    let mut result: Vec<String> = operation_strings.collect();
    result.extend(fragment_strings);
    Ok(result
        .join("-------------------------------------------------------------------------------\n"))
}
