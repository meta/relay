/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

use std::sync::LazyLock;

use common::ArgumentName;
use common::Diagnostic;
use common::DiagnosticsResult;
use common::DirectiveName;
use common::Location;
use common::SourceLocationKey;
use common::WithLocation;
use graphql_ir::ConstantValue;
use graphql_ir::Directive;
use graphql_ir::OperationDefinitionName;
use graphql_ir::Value;
use graphql_text_printer::PrinterOptions;
use graphql_text_printer::print_value;
use intern::Lookup;
use intern::string_key::Intern;
use schema::SDLSchema;

use super::validation_message::ValidationMessage;

pub static REFETCHABLE_NAME: LazyLock<DirectiveName> =
    LazyLock::new(|| DirectiveName("refetchable".intern()));
static QUERY_NAME_ARG: LazyLock<ArgumentName> =
    LazyLock::new(|| ArgumentName("queryName".intern()));
static DIRECTIVES_ARG: LazyLock<ArgumentName> =
    LazyLock::new(|| ArgumentName("directives".intern()));
static PREFER_FETCHABLE_ARG: LazyLock<ArgumentName> =
    LazyLock::new(|| ArgumentName("preferFetchable".intern()));

/// Represents the @refetchable Relay directive:
///
/// ```graphql
/// directive @refetchable(
///   queryName: String!
///   directives: [String!]
///   preferFetchable: Boolean
/// ) on FRAGMENT_DEFINITION
/// ```
pub struct RefetchableDirective {
    pub query_name: WithLocation<OperationDefinitionName>,
    pub directives: Vec<Directive>,
    pub prefer_fetchable: bool,
}

impl RefetchableDirective {
    pub fn from_directive(schema: &SDLSchema, directive: &Directive) -> DiagnosticsResult<Self> {
        let mut name = None;
        let mut directives = Vec::new();
        let mut prefer_fetchable = false;

        for argument in &directive.arguments {
            if argument.name.item == *QUERY_NAME_ARG {
                if let Some(query_name) = argument.value.item.get_string_literal() {
                    name = Some(WithLocation::new(
                        argument.value.location,
                        OperationDefinitionName(query_name),
                    ));
                } else {
                    return Err(vec![Diagnostic::error(
                        ValidationMessage::ExpectQueryNameToBeString {
                            query_name_value: print_value(
                                schema,
                                &argument.value.item,
                                PrinterOptions::default(),
                            ),
                        },
                        argument.name.location,
                    )]);
                }
            } else if argument.name.item == *DIRECTIVES_ARG {
                directives = if let Value::Constant(ConstantValue::List(items)) =
                    &argument.value.item
                {
                    items
                        .iter()
                        .map(|item| {
                            if let ConstantValue::String(directive_string) = item {
                                let ast_directive = graphql_syntax::parse_directive(
                                    &graphql_syntax::unescape_string_value(directive_string.lookup()),
                                    SourceLocationKey::generated(),
                                    // We don't currently have span information
                                    // for constant values, so we can't derive a
                                    // reasonable offset here.
                                    0
                                )
                                .map_err(|mut diagnostics| {
                                    for diagnostic in &mut diagnostics {
                                        diagnostic.override_location(argument.value.location);
                                    }
                                    diagnostics
                                })?;
                                graphql_ir::build_directive(
                                    schema,
                                    &ast_directive,
                                    graphql_syntax::DirectiveLocation::Query,
                                    // We don't currently have span information
                                    // for constant values, so we can't derive a
                                    // reasonable offset, which means the spans
                                    // attached to `ast_directive` are invalid.
                                    Location::generated(),
                                )
                                .map_err(|mut diagnostics| {
                                    for diagnostic in &mut diagnostics {
                                        diagnostic.override_location(argument.value.location);
                                    }
                                    diagnostics
                                })
                            } else {
                                Err(vec![Diagnostic::error(
                                    ValidationMessage::RefetchableDirectivesArgRequiresLiteralStringList,
                                    argument.value.location,
                                )])
                            }
                        })
                        .collect::<DiagnosticsResult<_>>()
                } else {
                    Err(vec![Diagnostic::error(
                        ValidationMessage::RefetchableDirectivesArgRequiresLiteralStringList,
                        argument.value.location,
                    )])
                }?
            } else if argument.name.item == *PREFER_FETCHABLE_ARG {
                if let Value::Constant(ConstantValue::Boolean(val)) = argument.value.item {
                    prefer_fetchable = val;
                } else {
                    return Err(vec![Diagnostic::error(
                        ValidationMessage::ExpectPreferFetchableToBeConstantBoolean {
                            prefer_fetchable_value: print_value(
                                schema,
                                &argument.value.item,
                                PrinterOptions::default(),
                            ),
                        },
                        argument.name.location,
                    )]);
                }
            } else {
                // should be validated by general directive validations
                panic!(
                    "Unexpected name on @refetchable query: `{}`",
                    argument.name.item
                )
            }
        }
        Ok(Self {
            query_name: name.unwrap(),
            directives,
            prefer_fetchable,
        })
    }
}
