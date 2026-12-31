/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

use std::fmt::Result as FmtResult;
use std::fmt::Write;

use ::intern::string_key::StringKey;
use intern::intern;
use itertools::Itertools;
use relay_config::TypegenConfig;

use crate::KEY_DATA;
use crate::KEY_FRAGMENT_SPREADS;
use crate::KEY_FRAGMENT_TYPE;
use crate::KEY_SERVER_FRAGMENT;
use crate::KEY_SERVER_OPERATION;
use crate::writer::AST;
use crate::writer::FunctionTypeAssertion;
use crate::writer::KeyValuePairProp;
use crate::writer::Prop;
use crate::writer::SortedASTList;
use crate::writer::SortedStringKeyList;
use crate::writer::StringLiteral;
use crate::writer::Writer;

pub struct TypeScriptPrinter {
    result: String,
    use_import_type_syntax: bool,
    include_undefined_in_nullable_union: bool,
    indentation: usize,
}

impl Write for TypeScriptPrinter {
    fn write_str(&mut self, s: &str) -> FmtResult {
        self.result.write_str(s)
    }
}

impl Writer for TypeScriptPrinter {
    fn into_string(self: Box<Self>) -> String {
        self.result
    }

    fn get_runtime_fragment_import(&self) -> &'static str {
        "FragmentRefs"
    }

    fn write(&mut self, ast: &AST) -> FmtResult {
        match ast {
            AST::Any => write!(&mut self.result, "any"),
            AST::Mixed => write!(&mut self.result, "unknown"),
            AST::Empty => write!(&mut self.result, "never"),
            AST::String => write!(&mut self.result, "string"),
            AST::StringLiteral(literal) => self.write_string_literal(**literal),
            AST::OtherTypename => self.write_other_string(),
            AST::Number => write!(&mut self.result, "number"),
            AST::Boolean => write!(&mut self.result, "boolean"),
            AST::Callable(return_type) => self.write_callable(return_type),
            AST::Identifier(identifier) => write!(&mut self.result, "{identifier}"),
            AST::RawType(raw) => write!(&mut self.result, "{raw}"),
            AST::Union(members) => self.write_union(members),
            AST::ReadOnlyArray(of_type) => self.write_read_only_array(of_type),
            AST::Nullable(of_type) => self.write_nullable(of_type),
            AST::NonNullable(of_type) => self.write_non_nullable(of_type),
            AST::ExactObject(object) => self.write_object(object),
            AST::InexactObject(object) => self.write_object(object),
            AST::Local3DPayload(document_name, selections) => {
                self.write_local_3d_payload(*document_name, selections)
            }
            AST::FragmentReference(fragments) => self.write_fragment_references(fragments),
            AST::FragmentReferenceType(fragment) => self.write_fragment_references_type(*fragment),
            AST::ReturnTypeOfFunctionWithName(function_name) => {
                self.write_return_type_of_function_with_name(*function_name)
            }
            AST::ReturnTypeOfMethodCall(object, method_name) => {
                self.write_return_type_of_method_call(object, *method_name)
            }
            AST::AssertFunctionType(FunctionTypeAssertion {
                function_name,
                arguments,
                return_type,
            }) => self.write_assert_function_type(*function_name, arguments, return_type),
            AST::GenericType { outer, inner } => self.write_generic_type(*outer, inner),
            AST::PropertyType {
                type_,
                property_name,
            } => {
                self.write(type_)?;
                write!(&mut self.result, "['{property_name}']")
            }
        }
    }

    fn write_type_assertion(&mut self, name: &str, value: &AST) -> FmtResult {
        write!(&mut self.result, "({name} as ")?;
        self.write(value)?;
        writeln!(&mut self.result, ");")
    }

    fn write_type_definition(&mut self, name: &str, value: &AST) -> FmtResult {
        write!(&mut self.result, "type {name} = ")?;
        self.write(value)?;
        writeln!(&mut self.result, ";")
    }

    fn write_export_type(&mut self, name: &str, value: &AST) -> FmtResult {
        write!(&mut self.result, "export type {name} = ")?;
        self.write(value)?;
        writeln!(&mut self.result, ";")
    }

    fn write_import_module_default(&mut self, name: &str, from: &str) -> FmtResult {
        let from_without_extension = from.strip_suffix(".ts").unwrap_or(from);
        writeln!(
            &mut self.result,
            "import {}{name} from \"{from_without_extension}\";",
            if self.use_import_type_syntax {
                "type "
            } else {
                ""
            }
        )
    }

    fn write_import_module_named(
        &mut self,
        name: &str,
        import_as: Option<&str>,
        from: &str,
    ) -> FmtResult {
        let import_type = if let Some(import_as) = import_as {
            format!("{name} as {import_as}")
        } else {
            name.to_string()
        };
        self.write_import_type(&[&import_type], from)
    }

    fn write_import_type(&mut self, types: &[&str], from: &str) -> FmtResult {
        let from_without_extension = from.strip_suffix(".ts").unwrap_or(from);
        writeln!(
            &mut self.result,
            "import {}{{ {} }} from \"{}\";",
            if self.use_import_type_syntax {
                "type "
            } else {
                ""
            },
            types.iter().format(", "),
            from_without_extension
        )
    }

    // In TypeScript, we don't need to import "any" fragment types, these are unused.
    fn write_any_type_definition(&mut self, _name: &str) -> FmtResult {
        Ok(())
    }

    // In TypeScript, we don't export & import fragments. We just use the generic FragmentRefs type instead.
    fn write_import_fragment_type(&mut self, _types: &[&str], _from: &str) -> FmtResult {
        Ok(())
    }

    fn write_export_fragment_type(&mut self, _name: &str) -> FmtResult {
        Ok(())
    }

    fn write_export_fragment_types(
        &mut self,
        _fragment_type_name_1: &str,
        _fragment_type_name_2: &str,
    ) -> FmtResult {
        Ok(())
    }
}

impl TypeScriptPrinter {
    pub fn new(config: &TypegenConfig) -> Self {
        Self {
            result: String::new(),
            indentation: 0,
            use_import_type_syntax: config.use_import_type_syntax,
            include_undefined_in_nullable_union: !config
                .typescript_exclude_undefined_from_nullable_union,
        }
    }

    fn write_indentation(&mut self) -> FmtResult {
        self.result.write_str(&"  ".repeat(self.indentation))
    }

    fn write_string_literal(&mut self, literal: StringKey) -> FmtResult {
        write!(&mut self.result, "\"{literal}\"")
    }

    fn write_other_string(&mut self) -> FmtResult {
        write!(&mut self.result, r#""%other""#)
    }

    fn write_union(&mut self, members: &[AST]) -> FmtResult {
        let mut first = true;
        for member in members {
            if first {
                first = false;
            } else {
                write!(&mut self.result, " | ")?;
            }
            self.write(member)?;
        }
        Ok(())
    }

    fn write_read_only_array(&mut self, of_type: &AST) -> FmtResult {
        write!(&mut self.result, "ReadonlyArray<")?;
        self.write(of_type)?;
        write!(&mut self.result, ">")
    }

    fn write_non_nullable(&mut self, of_type: &AST) -> FmtResult {
        write!(&mut self.result, "NonNullable<")?;
        self.write(of_type)?;
        write!(&mut self.result, ">")
    }

    fn write_nullable(&mut self, of_type: &AST) -> FmtResult {
        let null_type = AST::RawType(intern!("null"));
        let undefined_type = AST::RawType(intern!("undefined"));
        if let AST::Union(members) = of_type {
            let mut new_members = Vec::with_capacity(members.len() + 1);
            new_members.extend_from_slice(members);
            new_members.push(null_type);
            if self.include_undefined_in_nullable_union {
                new_members.push(undefined_type);
            }
            self.write_union(&new_members)?;
        } else {
            let mut union_members = vec![of_type.clone(), null_type];
            if self.include_undefined_in_nullable_union {
                union_members.push(undefined_type)
            }
            self.write_union(&union_members)?;
        }
        Ok(())
    }

    fn write_object(&mut self, props: &[Prop]) -> FmtResult {
        let spread_count = props
            .iter()
            .filter(|prop| matches!(prop, Prop::Spread(_)))
            .count();

        if spread_count == 0 {
            return self.write_object_literal(props);
        }

        let mut needs_separator = false;
        if spread_count < props.len() {
            self.write_object_literal(props)?;
            needs_separator = true;
        }
        for prop in props {
            if let Prop::Spread(spread) = prop {
                if needs_separator {
                    write!(&mut self.result, " & ")?;
                }
                needs_separator = true;
                if spread.conditional {
                    self.write(&AST::GenericType {
                        outer: intern!("Partial"),
                        inner: vec![AST::Identifier(spread.value)],
                    })?;
                } else {
                    self.write(&AST::Identifier(spread.value))?;
                }
            }
        }
        Ok(())
    }

    fn write_object_literal(&mut self, props: &[Prop]) -> FmtResult {
        if props.is_empty() {
            write!(&mut self.result, "Record<PropertyKey, never>")?;
            return Ok(());
        }

        writeln!(&mut self.result, "{{")?;
        self.indentation += 1;

        for prop in props {
            match prop {
                Prop::Spread(_) => continue,
                Prop::KeyValuePair(key_value_pair) => {
                    self.write_indentation()?;
                    if let AST::OtherTypename = key_value_pair.value {
                        writeln!(
                            &mut self.result,
                            "// This will never be '%other', but we need some"
                        )?;
                        self.write_indentation()?;
                        writeln!(
                            &mut self.result,
                            "// value in case none of the concrete values match."
                        )?;
                        self.write_indentation()?;
                    }
                    if key_value_pair.read_only {
                        write!(&mut self.result, "readonly ")?;
                    }
                    if key_value_pair.key == *KEY_FRAGMENT_SPREADS
                        || key_value_pair.key == *KEY_FRAGMENT_TYPE
                        || key_value_pair.key == *KEY_DATA
                        || key_value_pair.key == *KEY_SERVER_FRAGMENT
                        || key_value_pair.key == *KEY_SERVER_OPERATION
                    {
                        write!(&mut self.result, "\" {}\"", key_value_pair.key)?;
                    } else {
                        write!(&mut self.result, "{}", key_value_pair.key)?;
                    }
                    if key_value_pair.optional {
                        write!(&mut self.result, "?")?;
                    }
                    write!(&mut self.result, ": ")?;
                    self.write(&key_value_pair.value)?;
                    writeln!(&mut self.result, ";")?;
                }
                Prop::GetterSetterPair(getter_setter_pair) => {
                    // Write the getter
                    self.write_indentation()?;
                    write!(&mut self.result, "get ")?;
                    self.write(&AST::Identifier(getter_setter_pair.key))?;
                    write!(&mut self.result, "(): ")?;
                    self.write(&getter_setter_pair.getter_return_value)?;
                    writeln!(&mut self.result, ";")?;

                    // Write the setter
                    self.write_indentation()?;
                    write!(&mut self.result, "set ")?;
                    self.write(&AST::Identifier(getter_setter_pair.key))?;
                    write!(&mut self.result, "(value: ")?;
                    self.write(&getter_setter_pair.setter_parameter)?;
                    writeln!(&mut self.result, ");")?;
                }
            }
        }
        self.indentation -= 1;
        self.write_indentation()?;
        write!(&mut self.result, "}}")?;
        Ok(())
    }

    fn write_local_3d_payload(&mut self, document_name: StringKey, selections: &AST) -> FmtResult {
        write!(&mut self.result, "Local3DPayload<\"{document_name}\", ")?;
        self.write(selections)?;
        write!(&mut self.result, ">")?;
        Ok(())
    }

    fn write_fragment_references(&mut self, fragments: &SortedStringKeyList) -> FmtResult {
        write!(&mut self.result, "FragmentRefs<")?;
        self.write(&AST::Union(SortedASTList::new(
            fragments
                .iter()
                .map(|key| AST::StringLiteral(StringLiteral(*key)))
                .collect(),
        )))?;
        write!(&mut self.result, ">")
    }

    fn write_fragment_references_type(&mut self, fragment: StringKey) -> FmtResult {
        self.write(&AST::StringLiteral(StringLiteral(fragment)))
    }

    fn write_return_type_of_function_with_name(&mut self, function_name: StringKey) -> FmtResult {
        write!(&mut self.result, "ReturnType<typeof {function_name}>")
    }

    fn write_return_type_of_method_call(
        &mut self,
        object: &AST,
        method_name: StringKey,
    ) -> FmtResult {
        write!(&mut self.result, "ReturnType<")?;
        self.write(object)?;
        write!(&mut self.result, "[\"{method_name}\"]>")
    }

    fn write_callable(&mut self, return_type: &AST) -> FmtResult {
        write!(&mut self.result, "() => ")?;
        self.write(return_type)
    }

    fn write_generic_type(&mut self, outer: StringKey, inner: &[AST]) -> FmtResult {
        write!(&mut self.result, "{outer}<")?;
        for (i, inner_type) in inner.iter().enumerate() {
            if i > 0 {
                write!(&mut self.result, ", ")?;
            }
            self.write(inner_type)?;
        }
        write!(&mut self.result, ">")
    }

    fn write_assert_function_type(
        &mut self,
        function_name: StringKey,
        arguments: &[KeyValuePairProp],
        return_type: &AST,
    ) -> FmtResult {
        writeln!(
            &mut self.result,
            "// Type assertion validating that `{function_name}` resolver is correctly implemented."
        )?;
        writeln!(
            &mut self.result,
            "// A type error here indicates that the type signature of the resolver module is incorrect."
        )?;
        if self.use_import_type_syntax {
            // The ambient declaration emits no runtime code, and TypeScript checks its
            // default type argument against the constraint. Unlike a local type alias,
            // `noUnusedLocals` doesn't report it.
            write!(
                &mut self.result,
                "declare function {function_name}$check<$Resolver extends ("
            )?;
        } else {
            write!(&mut self.result, "({function_name} satisfies (")?;
        }
        if !arguments.is_empty() {
            writeln!(&mut self.result)?;
            self.indentation += 1;
            for argument in arguments.iter() {
                self.write_indentation()?;
                write!(&mut self.result, "{}: ", argument.key)?;
                self.write(&argument.value)?;
                writeln!(&mut self.result, ",")?;
            }
            self.indentation -= 1;
        }
        write!(&mut self.result, ") => ")?;
        self.write(return_type)?;
        if self.use_import_type_syntax {
            writeln!(&mut self.result, " = typeof {function_name}>(): $Resolver;")
        } else {
            writeln!(&mut self.result, ");")
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::writer::ExactObject;
    use crate::writer::InexactObject;
    use crate::writer::KeyValuePairProp;
    use crate::writer::SortedASTList;
    use crate::writer::SpreadProp;

    fn print_type(ast: &AST) -> String {
        print_type_with_config(ast)
    }

    fn print_type_with_config(ast: &AST) -> String {
        let mut printer = Box::new(TypeScriptPrinter::new(&Default::default()));
        printer.write(ast).unwrap();
        printer.into_string()
    }

    #[test]
    fn scalar_types() {
        assert_eq!(print_type(&AST::Any), "any".to_string());
        assert_eq!(print_type(&AST::String), "string".to_string());
        assert_eq!(print_type(&AST::Number), "number".to_string());
    }

    #[test]
    fn union_type() {
        assert_eq!(
            print_type(&AST::Union(SortedASTList::new(vec![
                AST::String,
                AST::Number
            ]))),
            "string | number".to_string()
        );
    }

    #[test]
    fn read_only_array_type() {
        assert_eq!(
            print_type(&AST::ReadOnlyArray(Box::new(AST::String))),
            "ReadonlyArray<string>".to_string()
        );
    }

    #[test]
    fn nullable_type() {
        assert_eq!(
            print_type(&AST::Nullable(Box::new(AST::String))),
            "string | null | undefined".to_string()
        );

        assert_eq!(
            print_type(&AST::Nullable(Box::new(AST::Union(SortedASTList::new(
                vec![AST::String, AST::Number],
            ))))),
            "string | number | null | undefined"
        )
    }

    #[test]
    fn exact_object() {
        assert_eq!(
            print_type(&AST::ExactObject(ExactObject::new(Vec::new()))),
            r"Record<PropertyKey, never>".to_string()
        );

        assert_eq!(
            print_type(&AST::ExactObject(ExactObject::new(vec![
                Prop::KeyValuePair(KeyValuePairProp {
                    key: intern!("single"),
                    optional: false,
                    read_only: false,
                    value: AST::String,
                })
            ]))),
            r"{
  single: string;
}"
            .to_string()
        );
        assert_eq!(
            print_type(&AST::ExactObject(ExactObject::new(vec![
                Prop::KeyValuePair(KeyValuePairProp {
                    key: intern!("foo"),
                    optional: true,
                    read_only: false,
                    value: AST::String,
                }),
                Prop::KeyValuePair(KeyValuePairProp {
                    key: intern!("bar"),
                    optional: false,
                    read_only: true,
                    value: AST::Number,
                }),
            ]))),
            r"{
  readonly bar: number;
  foo?: string;
}"
            .to_string()
        );
    }

    #[test]
    fn object_spread_becomes_intersection() {
        assert_eq!(
            print_type(&AST::ExactObject(ExactObject::new(vec![Prop::Spread(
                SpreadProp {
                    value: intern!("Header_user$normalization"),
                    conditional: false,
                }
            )]))),
            "Header_user$normalization".to_string()
        );

        assert_eq!(
            print_type(&AST::ExactObject(ExactObject::new(vec![
                Prop::KeyValuePair(KeyValuePairProp {
                    key: intern!("id"),
                    optional: false,
                    read_only: true,
                    value: AST::String,
                }),
                Prop::Spread(SpreadProp {
                    value: intern!("Header_user$normalization"),
                    conditional: false,
                }),
            ]))),
            r"{
  readonly id: string;
} & Header_user$normalization"
                .to_string()
        );

        assert_eq!(
            print_type(&AST::ExactObject(ExactObject::new(vec![
                Prop::Spread(SpreadProp {
                    value: intern!("B$normalization"),
                    conditional: false,
                }),
                Prop::Spread(SpreadProp {
                    value: intern!("A$normalization"),
                    conditional: false,
                }),
            ]))),
            "A$normalization & B$normalization".to_string()
        );
    }

    #[test]
    fn conditional_object_spread_becomes_partial_intersection() {
        assert_eq!(
            print_type(&AST::ExactObject(ExactObject::new(vec![Prop::Spread(
                SpreadProp {
                    value: intern!("Actor_card$normalization"),
                    conditional: true,
                }
            )]))),
            "Partial<Actor_card$normalization>".to_string()
        );
    }

    #[test]
    fn nullable_object_spread_does_not_need_parentheses() {
        assert_eq!(
            print_type(&AST::Nullable(Box::new(AST::ExactObject(
                ExactObject::new(vec![
                    Prop::KeyValuePair(KeyValuePairProp {
                        key: intern!("id"),
                        optional: false,
                        read_only: true,
                        value: AST::String,
                    }),
                    Prop::Spread(SpreadProp {
                        value: intern!("Header_user$normalization"),
                        conditional: false,
                    }),
                ])
            )))),
            r"{
  readonly id: string;
} & Header_user$normalization | null | undefined"
                .to_string()
        );
    }

    #[test]
    fn any_type_definition_is_omitted() {
        let mut printer = Box::new(TypeScriptPrinter::new(&Default::default()));
        printer
            .write_any_type_definition("Header_user$normalization")
            .unwrap();
        assert_eq!(printer.into_string(), "");
    }

    #[test]
    fn explicit_any_type_definition() {
        let mut printer = Box::new(TypeScriptPrinter::new(&Default::default()));
        printer
            .write_type_definition("Header_user$normalization", &AST::Any)
            .unwrap();
        assert_eq!(
            printer.into_string(),
            "type Header_user$normalization = any;\n"
        );
    }

    #[test]
    fn nested_object() {
        assert_eq!(
            print_type(&AST::ExactObject(ExactObject::new(vec![
                Prop::KeyValuePair(KeyValuePairProp {
                    key: intern!("foo"),
                    optional: true,
                    read_only: false,
                    value: AST::ExactObject(ExactObject::new(vec![
                        Prop::KeyValuePair(KeyValuePairProp {
                            key: intern!("nested_foo"),
                            optional: true,
                            read_only: false,
                            value: AST::String,
                        }),
                        Prop::KeyValuePair(KeyValuePairProp {
                            key: intern!("nested_foo2"),
                            optional: false,
                            read_only: true,
                            value: AST::Number,
                        }),
                    ])),
                }),
                Prop::KeyValuePair(KeyValuePairProp {
                    key: intern!("bar"),
                    optional: false,
                    read_only: true,
                    value: AST::Number,
                }),
            ]))),
            r"{
  readonly bar: number;
  foo?: {
    nested_foo?: string;
    readonly nested_foo2: number;
  };
}"
            .to_string()
        );
    }

    #[test]
    fn inexact_object() {
        assert_eq!(
            print_type(&AST::InexactObject(InexactObject::new(Vec::new()))),
            "Record<PropertyKey, never>".to_string()
        );

        assert_eq!(
            print_type(&AST::InexactObject(InexactObject::new(vec![
                Prop::KeyValuePair(KeyValuePairProp {
                    key: intern!("single"),
                    optional: false,
                    read_only: false,
                    value: AST::String,
                }),
            ]))),
            r"{
  single: string;
}"
            .to_string()
        );

        assert_eq!(
            print_type(&AST::InexactObject(InexactObject::new(vec![
                Prop::KeyValuePair(KeyValuePairProp {
                    key: intern!("foo"),
                    optional: false,
                    read_only: false,
                    value: AST::String,
                }),
                Prop::KeyValuePair(KeyValuePairProp {
                    key: intern!("bar"),
                    optional: true,
                    read_only: true,
                    value: AST::Number,
                })
            ]))),
            r"{
  readonly bar?: number;
  foo: string;
}"
            .to_string()
        );
    }

    #[test]
    fn one_of_input_object() {
        assert_eq!(
            print_type(&AST::Union(SortedASTList::new(vec![
                AST::ExactObject(ExactObject::new(vec![
                    Prop::KeyValuePair(KeyValuePairProp {
                        key: intern!("foo"),
                        value: AST::String,
                        read_only: false,
                        optional: false
                    }),
                    Prop::KeyValuePair(KeyValuePairProp {
                        key: intern!("bar"),
                        value: AST::Empty,
                        read_only: false,
                        optional: true
                    })
                ])),
                AST::ExactObject(ExactObject::new(vec![
                    Prop::KeyValuePair(KeyValuePairProp {
                        key: intern!("foo"),
                        value: AST::Empty,
                        read_only: false,
                        optional: true
                    }),
                    Prop::KeyValuePair(KeyValuePairProp {
                        key: intern!("bar"),
                        value: AST::String,
                        read_only: false,
                        optional: false
                    })
                ]))
            ]))),
            r"{
  bar?: never;
  foo: string;
} | {
  bar: string;
  foo?: never;
}"
        );
    }

    #[test]
    fn other_comment() {
        assert_eq!(
            print_type(&AST::ExactObject(ExactObject::new(vec![
                Prop::KeyValuePair(KeyValuePairProp {
                    key: intern!("with_comment"),
                    optional: false,
                    read_only: false,
                    value: AST::OtherTypename,
                }),
            ]))),
            r#"{
  // This will never be '%other', but we need some
  // value in case none of the concrete values match.
  with_comment: "%other";
}"#
            .to_string()
        );
    }

    #[test]
    fn import_type() {
        let mut printer = Box::new(TypeScriptPrinter::new(&Default::default()));
        printer.write_import_type(&["A", "B"], "module").unwrap();
        assert_eq!(printer.into_string(), "import { A, B } from \"module\";\n");

        let mut printer = Box::new(TypeScriptPrinter::new(&Default::default()));
        printer.write_import_type(&["A", "B"], "module.ts").unwrap();
        assert_eq!(printer.into_string(), "import { A, B } from \"module\";\n");

        let mut printer = Box::new(TypeScriptPrinter::new(&Default::default()));
        printer
            .write_import_type(&["A", "B"], "../../../module.ts.ts")
            .unwrap();
        assert_eq!(
            printer.into_string(),
            "import { A, B } from \"../../../module.ts\";\n"
        );

        let mut printer = Box::new(TypeScriptPrinter::new(&TypegenConfig {
            use_import_type_syntax: true,
            ..Default::default()
        }));
        printer.write_import_type(&["C"], "./foo").unwrap();
        assert_eq!(printer.into_string(), "import type { C } from \"./foo\";\n");
    }

    #[test]
    fn import_module() {
        let mut printer = Box::new(TypeScriptPrinter::new(&Default::default()));
        printer.write_import_module_default("A", "module").unwrap();
        assert_eq!(printer.into_string(), "import A from \"module\";\n");

        let mut printer = Box::new(TypeScriptPrinter::new(&Default::default()));
        printer
            .write_import_module_default("A", "../../module.ts")
            .unwrap();
        assert_eq!(printer.into_string(), "import A from \"../../module\";\n");

        let mut printer = Box::new(TypeScriptPrinter::new(&Default::default()));
        printer
            .write_import_module_default("A", "../../module.ts.ts")
            .unwrap();
        assert_eq!(
            printer.into_string(),
            "import A from \"../../module.ts\";\n"
        );

        let mut printer = Box::new(TypeScriptPrinter::new(&TypegenConfig {
            use_import_type_syntax: true,
            ..Default::default()
        }));
        printer.write_import_module_default("A", "module").unwrap();
        assert_eq!(printer.into_string(), "import type A from \"module\";\n");
    }

    #[test]
    fn function_return_type() {
        assert_eq!(
            print_type(&AST::ReturnTypeOfFunctionWithName(intern!("someFunc"),)),
            "ReturnType<typeof someFunc>".to_string()
        );
    }
}
