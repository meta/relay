/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

use common::NamedItem;
use graphql_ir::FragmentDefinition;
use graphql_ir::OperationDefinition;
use graphql_syntax::OperationKind;
use relay_config::TypegenLanguage;
use relay_transforms::INLINE_DIRECTIVE_NAME;
use relay_transforms::RefetchableMetadata;
use relay_transforms::SERVER_DIRECTIVE;
use relay_transforms::UPDATABLE_DIRECTIVE;
use relay_typegen::has_raw_response_type_directive;

/// Specifies the imported and exported generated types of an
/// artifact.
pub struct ArtifactGeneratedTypes {
    pub imported_types: &'static str,
    pub ast_type: String,
    pub exported_type: Option<String>,
}

fn runtime_type_name(name: &str, use_flow_jsdoc: bool) -> String {
    if use_flow_jsdoc {
        format!("import('relay-runtime').{name}")
    } else {
        name.to_string()
    }
}

impl ArtifactGeneratedTypes {
    pub fn from_operation(
        operation: &OperationDefinition,
        skip_types: bool,
        is_client_only: bool,
        language: TypegenLanguage,
        use_flow_jsdoc: bool,
    ) -> Self {
        let is_server_operation = operation.kind == OperationKind::Query
            && operation.directives.named(*SERVER_DIRECTIVE).is_some();
        if is_server_operation {
            let server_query = runtime_type_name("ServerQuery", use_flow_jsdoc);
            let exported_type = if skip_types || language == TypegenLanguage::TypeScript {
                None
            } else if has_raw_response_type_directive(operation) {
                Some(format!(
                    "{server_query}<\n  {name}$variables,\n  {name}$data,\n  {name}$rawResponse,\n>",
                    name = operation.name.item.0
                ))
            } else {
                Some(format!(
                    "{server_query}<\n  {name}$variables,\n  {name}$data,\n>",
                    name = operation.name.item.0
                ))
            };
            return Self {
                imported_types: if skip_types || language == TypegenLanguage::TypeScript {
                    "ServerRequest"
                } else {
                    "ServerQuery, ServerRequest"
                },
                ast_type: if !skip_types && language == TypegenLanguage::TypeScript {
                    format!("ServerRequest<{}>", operation.name.item.0)
                } else {
                    runtime_type_name("ServerRequest", use_flow_jsdoc)
                },
                exported_type,
            };
        }

        if skip_types || language == TypegenLanguage::TypeScript {
            Self {
                imported_types: "ConcreteRequest",
                ast_type: runtime_type_name("ConcreteRequest", use_flow_jsdoc),
                exported_type: None,
            }
        } else {
            let (kind, imported_types) = match operation.kind {
                OperationKind::Query => {
                    if is_client_only {
                        ("ClientQuery", "ClientRequest, ClientQuery")
                    } else {
                        ("Query", "ConcreteRequest, Query")
                    }
                }
                OperationKind::Mutation => {
                    if is_client_only {
                        ("Mutation", "ClientRequest, Mutation")
                    } else {
                        ("Mutation", "ConcreteRequest, Mutation")
                    }
                }
                OperationKind::Subscription => (
                    "GraphQLSubscription",
                    "ConcreteRequest, GraphQLSubscription",
                ),
            };
            let kind = runtime_type_name(kind, use_flow_jsdoc);
            let exported_type = if has_raw_response_type_directive(operation) {
                format!(
                    "{kind}<\n  {name}$variables,\n  {name}$data,\n  {name}$rawResponse,\n>",
                    name = operation.name.item.0
                )
            } else {
                format!(
                    "{kind}<\n  {name}$variables,\n  {name}$data,\n>",
                    name = operation.name.item.0
                )
            };
            Self {
                imported_types,
                ast_type: runtime_type_name(
                    if is_client_only {
                        "ClientRequest"
                    } else {
                        "ConcreteRequest"
                    },
                    use_flow_jsdoc,
                ),
                exported_type: Some(exported_type),
            }
        }
    }

    pub fn from_updatable_query(
        typegen_operation: &OperationDefinition,
        skip_types: bool,
        language: TypegenLanguage,
        use_flow_jsdoc: bool,
    ) -> Self {
        if skip_types || language == TypegenLanguage::TypeScript {
            Self {
                imported_types: "ConcreteUpdatableQuery",
                ast_type: runtime_type_name("ConcreteUpdatableQuery", use_flow_jsdoc),
                exported_type: None,
            }
        } else {
            let updatable_query = runtime_type_name("UpdatableQuery", use_flow_jsdoc);
            let exported_type = format!(
                "{updatable_query}<\n  {name}$variables,\n  {name}$data,\n>",
                name = typegen_operation.name.item.0,
            );
            Self {
                imported_types: "UpdatableQuery, ConcreteUpdatableQuery",
                ast_type: runtime_type_name("ConcreteUpdatableQuery", use_flow_jsdoc),
                exported_type: Some(exported_type),
            }
        }
    }

    pub fn from_fragment(
        fragment: &FragmentDefinition,
        skip_types: bool,
        language: TypegenLanguage,
        use_flow_jsdoc: bool,
    ) -> Self {
        let is_inline_data_fragment = fragment.directives.named(*INLINE_DIRECTIVE_NAME).is_some();
        let is_updatable_fragment = fragment.directives.named(*UPDATABLE_DIRECTIVE).is_some();

        if skip_types || language == TypegenLanguage::TypeScript {
            if is_inline_data_fragment {
                Self {
                    imported_types: "ReaderInlineDataFragment",
                    ast_type: runtime_type_name("ReaderInlineDataFragment", use_flow_jsdoc),
                    exported_type: None,
                }
            } else {
                Self {
                    imported_types: "ReaderFragment",
                    ast_type: runtime_type_name("ReaderFragment", use_flow_jsdoc),
                    exported_type: None,
                }
            }
        } else if is_inline_data_fragment {
            let inline_fragment = runtime_type_name("InlineFragment", use_flow_jsdoc);
            Self {
                imported_types: "InlineFragment, ReaderInlineDataFragment",
                ast_type: runtime_type_name("ReaderInlineDataFragment", use_flow_jsdoc),
                exported_type: Some(format!(
                    "{inline_fragment}<\n  {name}$fragmentType,\n  {name}$data,\n>",
                    name = fragment.name.item
                )),
            }
        } else if let Some(refetchable_metadata) = RefetchableMetadata::find(&fragment.directives) {
            if refetchable_metadata.is_prefetchable_pagination {
                let prefetchable =
                    runtime_type_name("PrefetchableRefetchableFragment", use_flow_jsdoc);
                Self {
                    imported_types: "ReaderFragment, PrefetchableRefetchableFragment",
                    ast_type: runtime_type_name("ReaderFragment", use_flow_jsdoc),
                    exported_type: Some(format!(
                        "{prefetchable}<\n  {name}$fragmentType,\n  {name}$data,\n  {name}__edges$data,\n  {refetchable_name}$variables,\n>",
                        name = fragment.name.item,
                        refetchable_name = refetchable_metadata.operation_name
                    )),
                }
            } else {
                let refetchable = runtime_type_name("RefetchableFragment", use_flow_jsdoc);
                Self {
                    imported_types: "ReaderFragment, RefetchableFragment",
                    ast_type: runtime_type_name("ReaderFragment", use_flow_jsdoc),
                    exported_type: Some(format!(
                        "{refetchable}<\n  {name}$fragmentType,\n  {name}$data,\n  {refetchable_name}$variables,\n>",
                        name = fragment.name.item,
                        refetchable_name = refetchable_metadata.operation_name
                    )),
                }
            }
        } else if is_updatable_fragment {
            let updatable = runtime_type_name("UpdatableFragment", use_flow_jsdoc);
            Self {
                imported_types: "UpdatableFragment, ReaderFragment",
                ast_type: runtime_type_name("ReaderFragment", use_flow_jsdoc),
                exported_type: Some(format!(
                    "{updatable}<\n  {name}$fragmentType,\n  {name}$data,\n>",
                    name = fragment.name.item
                )),
            }
        } else {
            let frag = runtime_type_name("Fragment", use_flow_jsdoc);
            Self {
                imported_types: "Fragment, ReaderFragment",
                ast_type: runtime_type_name("ReaderFragment", use_flow_jsdoc),
                exported_type: Some(format!(
                    "{frag}<\n  {name}$fragmentType,\n  {name}$data,\n>",
                    name = fragment.name.item
                )),
            }
        }
    }
}
