/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

use std::fmt::Result as FmtResult;
use std::fmt::Write;

use ::intern::Lookup;
use ::intern::string_key::Intern;
use ::intern::string_key::StringKey;
use fnv::FnvHashMap;
use intern::intern;

use crate::KEY_DATA_ID;
use crate::LIVE_STATE_TYPE;
use crate::LOCAL_3D_PAYLOAD;
use crate::RELAY_RUNTIME;
use crate::RESULT_TYPE_NAME;
use crate::writer::AST;
use crate::writer::FunctionTypeAssertion;
use crate::writer::KeyValuePairProp;
use crate::writer::Prop;
use crate::writer::Writer;

pub struct FlowJsdocPrinter {
    result: String,
    indentation: usize,
    resolver_type_exprs: FnvHashMap<StringKey, (String, bool)>,
    wrote_assert_helper: bool,
    wrote_default_import_helper: bool,
    runtime_data_id_imported: bool,
}

impl Write for FlowJsdocPrinter {
    fn write_str(&mut self, s: &str) -> FmtResult {
        self.result.write_str(s)
    }
}

impl Writer for FlowJsdocPrinter {
    fn into_string(self: Box<Self>) -> String {
        self.result
    }

    fn write(&mut self, ast: &AST) -> FmtResult {
        match ast {
            AST::Any => write!(&mut self.result, "any"),
            AST::Mixed => write!(&mut self.result, "unknown"),
            AST::Empty => write!(&mut self.result, "empty"),
            AST::String => write!(&mut self.result, "string"),
            AST::StringLiteral(literal) => self.write_string_literal(**literal),
            AST::OtherTypename => self.write_other_string(),
            AST::Number => write!(&mut self.result, "number"),
            AST::Boolean => write!(&mut self.result, "boolean"),
            AST::Callable(return_type) => self.write_callable(return_type),
            AST::Identifier(identifier) => write!(&mut self.result, "{identifier}"),
            AST::RawType(raw) => {
                if *raw == *KEY_DATA_ID && self.runtime_data_id_imported {
                    write!(&mut self.result, "import(\"{RELAY_RUNTIME}\").{raw}")
                } else {
                    write!(&mut self.result, "{raw}")
                }
            }
            AST::Union(members) => self.write_union(members),
            AST::ReadOnlyArray(of_type) => self.write_read_only_array(of_type),
            AST::Nullable(of_type) => self.write_nullable(of_type),
            AST::NonNullable(of_type) => self.write_non_nullable(of_type),
            AST::ExactObject(props) => self.write_object(props, true),
            AST::InexactObject(props) => self.write_object(props, false),
            AST::Local3DPayload(document_name, selections) => {
                self.write_local_3d_payload(*document_name, selections)
            }
            AST::FragmentReference(fragments) => self.write_fragment_references(fragments),
            AST::FragmentReferenceType(fragment) => {
                write!(&mut self.result, "{fragment}$fragmentType")
            }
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
                let needs_parens = needs_parens_for_indexed_access(type_);
                if needs_parens {
                    write!(&mut self.result, "(")?;
                }
                self.write(type_)?;
                if needs_parens {
                    write!(&mut self.result, ")")?;
                }
                write!(&mut self.result, "['{property_name}']")
            }
        }
    }

    fn get_runtime_fragment_import(&self) -> &'static str {
        "FragmentType"
    }

    fn write_type_assertion(&mut self, actual_type: &str, value: &AST) -> FmtResult {
        self.ensure_default_import_helper()?;
        self.ensure_assert_helper()?;
        write!(
            &mut self.result,
            "/** @flow-no-export @typedef {{__RelayTypeAssert<"
        )?;
        self.write(value)?;
        writeln!(
            &mut self.result,
            ", {actual_type}>}} __RelayProvidedVariablesAssert */"
        )
    }

    fn write_type_definition(&mut self, name: &str, value: &AST) -> FmtResult {
        self.write_typedef(name, value, false)
    }

    fn write_export_type(&mut self, name: &str, value: &AST) -> FmtResult {
        self.write_typedef(name, value, true)
    }

    fn write_import_module_default(&mut self, name: &str, from: &str) -> FmtResult {
        self.resolver_type_exprs.insert(
            name.intern(),
            (
                format!("__RelayDefaultImport<typeof import(\"{from}\")>"),
                true,
            ),
        );
        Ok(())
    }

    fn write_import_module_named(
        &mut self,
        name: &str,
        import_as: Option<&str>,
        from: &str,
    ) -> FmtResult {
        let local_name = import_as.unwrap_or(name);
        self.resolver_type_exprs.insert(
            local_name.intern(),
            (format!("typeof import(\"{from}\").{name}"), false),
        );
        Ok(())
    }

    fn write_import_type(&mut self, types: &[&str], from: &str) -> FmtResult {
        for type_name in types {
            if from == RELAY_RUNTIME {
                if *type_name == "DataID" {
                    self.runtime_data_id_imported = true;
                    continue;
                }
                if matches!(
                    *type_name,
                    "FragmentType" | "LiveState" | "Local3DPayload" | "Result"
                ) {
                    continue;
                }
            }
            writeln!(
                &mut self.result,
                "/** @flow-no-export @typedef {{import(\"{from}\").{type_name}}} {type_name} */"
            )?;
        }
        Ok(())
    }

    fn write_import_fragment_type(&mut self, types: &[&str], from: &str) -> FmtResult {
        self.write_import_type(types, from)
    }

    fn write_export_fragment_type(&mut self, name: &str) -> FmtResult {
        writeln!(
            &mut self.result,
            "/** @opaque {name} extends {{import(\"{RELAY_RUNTIME}\").FragmentType}} */"
        )
    }

    fn write_export_fragment_types(
        &mut self,
        _fragment_type_name_1: &str,
        _fragment_type_name_2: &str,
    ) -> FmtResult {
        // Top-level `@opaque` and `@typedef` declarations are already exported in Flow JSDoc.
        Ok(())
    }

    fn write_any_type_definition(&mut self, name: &str) -> FmtResult {
        writeln!(
            &mut self.result,
            "/** @flow-no-export @typedef {{any}} {name} */"
        )
    }
}

impl FlowJsdocPrinter {
    pub fn new() -> Self {
        Self {
            result: String::new(),
            indentation: 0,
            resolver_type_exprs: Default::default(),
            wrote_assert_helper: false,
            wrote_default_import_helper: false,
            runtime_data_id_imported: false,
        }
    }

    fn ensure_assert_helper(&mut self) -> FmtResult {
        if !self.wrote_assert_helper {
            self.wrote_assert_helper = true;
            writeln!(
                &mut self.result,
                "/**\n * @flow-no-export\n * @template Expected\n * @template {{Expected}} Actual\n * @typedef {{Actual}} __RelayTypeAssert\n */"
            )?;
        }
        Ok(())
    }

    fn ensure_default_import_helper(&mut self) -> FmtResult {
        if !self.wrote_default_import_helper {
            self.wrote_default_import_helper = true;
            writeln!(
                &mut self.result,
                "/**\n * @flow-no-export\n * @template M\n * @typedef {{M extends {{ readonly default: infer D, ... }} ? D : M}} __RelayDefaultImport\n */"
            )?;
        }
        Ok(())
    }

    fn write_typedef(&mut self, name: &str, value: &AST, export: bool) -> FmtResult {
        if self.ast_uses_default_import(value) {
            self.ensure_default_import_helper()?;
        }
        if export {
            write!(&mut self.result, "/** @typedef {{")?;
        } else {
            write!(&mut self.result, "/** @flow-no-export @typedef {{")?;
        }
        self.write(value)?;
        writeln!(&mut self.result, "}} {name} */")
    }

    fn ast_uses_default_import(&self, ast: &AST) -> bool {
        match ast {
            AST::ReturnTypeOfFunctionWithName(name) => self
                .resolver_type_exprs
                .get(name)
                .is_some_and(|(_, needs_default)| *needs_default),
            AST::Union(members) => members.iter().any(|m| self.ast_uses_default_import(m)),
            AST::ReadOnlyArray(inner)
            | AST::Nullable(inner)
            | AST::NonNullable(inner)
            | AST::Callable(inner)
            | AST::Local3DPayload(_, inner)
            | AST::ReturnTypeOfMethodCall(inner, _)
            | AST::PropertyType { type_: inner, .. } => self.ast_uses_default_import(inner),
            AST::ExactObject(props) => props.iter().any(|p| self.prop_uses_default_import(p)),
            AST::InexactObject(props) => props.iter().any(|p| self.prop_uses_default_import(p)),
            AST::GenericType { inner, .. } => inner.iter().any(|t| self.ast_uses_default_import(t)),
            AST::AssertFunctionType(assertion) => {
                self.resolver_type_exprs
                    .get(&assertion.function_name)
                    .is_some_and(|(_, needs_default)| *needs_default)
                    || assertion
                        .arguments
                        .iter()
                        .any(|arg| self.ast_uses_default_import(&arg.value))
                    || self.ast_uses_default_import(&assertion.return_type)
            }
            _ => false,
        }
    }

    fn prop_uses_default_import(&self, prop: &Prop) -> bool {
        match prop {
            Prop::KeyValuePair(kvp) => self.ast_uses_default_import(&kvp.value),
            Prop::Spread(_) => false,
            Prop::GetterSetterPair(gs) => {
                self.ast_uses_default_import(&gs.getter_return_value)
                    || self.ast_uses_default_import(&gs.setter_parameter)
            }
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
            let needs_parens = matches!(member, AST::Callable(_))
                || matches!(member, AST::RawType(raw) if raw.lookup().contains("=>"));
            if needs_parens {
                write!(&mut self.result, "(")?;
            }
            self.write(member)?;
            if needs_parens {
                write!(&mut self.result, ")")?;
            }
        }
        Ok(())
    }

    fn write_fragment_references(&mut self, fragments: &[StringKey]) -> FmtResult {
        let mut first = true;
        for fragment in fragments {
            if first {
                first = false;
            } else {
                write!(&mut self.result, " & ")?;
            }
            write!(&mut self.result, "{fragment}$fragmentType")?;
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
        // In Flow JSDoc, `?T` means `T | null` (without `undefined`), so emit
        // `T | null | undefined` explicitly to match Flow's maybe type.
        match of_type {
            AST::Nullable(inner) => self.write_nullable(inner),
            AST::Callable(_) => {
                write!(&mut self.result, "(")?;
                self.write(of_type)?;
                write!(&mut self.result, ") | null | undefined")
            }
            AST::RawType(raw) if raw.lookup().contains("=>") => {
                write!(&mut self.result, "(")?;
                self.write(of_type)?;
                write!(&mut self.result, ") | null | undefined")
            }
            _ => {
                self.write(of_type)?;
                write!(&mut self.result, " | null | undefined")
            }
        }
    }

    fn write_object(&mut self, props: &[Prop], exact: bool) -> FmtResult {
        if props.is_empty() && exact {
            write!(&mut self.result, "{{}}")?;
            return Ok(());
        }

        writeln!(&mut self.result, "{{")?;
        self.indentation += 1;

        for prop in props {
            self.write_indentation()?;
            match prop {
                Prop::Spread(spread) => {
                    write!(&mut self.result, "...")?;
                    if spread.conditional {
                        self.write(&AST::GenericType {
                            outer: intern!("Partial"),
                            inner: vec![AST::Identifier(spread.value)],
                        })?;
                    } else {
                        self.write(&AST::Identifier(spread.value))?;
                    }
                    writeln!(&mut self.result, ",")?;
                    continue;
                }
                Prop::KeyValuePair(key_value_pair) => {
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
                    write!(&mut self.result, "{}", key_value_pair.key)?;
                    if key_value_pair.optional {
                        write!(&mut self.result, "?")?;
                    }
                    write!(&mut self.result, ": ")?;
                    self.write(&key_value_pair.value)?;
                    writeln!(&mut self.result, ",")?;
                }
                Prop::GetterSetterPair(getter_setter_pair) => {
                    write!(&mut self.result, "get ")?;
                    self.write(&AST::Identifier(getter_setter_pair.key))?;
                    write!(&mut self.result, "(): ")?;
                    self.write(&getter_setter_pair.getter_return_value)?;
                    writeln!(&mut self.result, ",")?;

                    self.write_indentation()?;
                    write!(&mut self.result, "set ")?;
                    self.write(&AST::Identifier(getter_setter_pair.key))?;
                    write!(&mut self.result, "(value: ")?;
                    self.write(&getter_setter_pair.setter_parameter)?;
                    writeln!(&mut self.result, "): void,")?;
                }
            };
        }
        if !exact {
            self.write_indentation()?;
            writeln!(&mut self.result, "...")?;
        }
        self.indentation -= 1;
        self.write_indentation()?;
        write!(&mut self.result, "}}")?;
        Ok(())
    }

    fn write_local_3d_payload(&mut self, document_name: StringKey, selections: &AST) -> FmtResult {
        write!(
            &mut self.result,
            "import(\"{RELAY_RUNTIME}\").{LOCAL_3D_PAYLOAD}<\"{document_name}\", "
        )?;
        self.write(selections)?;
        write!(&mut self.result, ">")
    }

    fn write_return_type_of_function_with_name(&mut self, function_name: StringKey) -> FmtResult {
        if let Some((expr, _)) = self.resolver_type_exprs.get(&function_name) {
            write!(&mut self.result, "ReturnType<{expr}>")
        } else {
            write!(&mut self.result, "ReturnType<typeof {function_name}>")
        }
    }

    fn write_return_type_of_method_call(
        &mut self,
        object: &AST,
        method_name: StringKey,
    ) -> FmtResult {
        write!(&mut self.result, "ReturnType<")?;
        let needs_parens = needs_parens_for_indexed_access(object);
        if needs_parens {
            write!(&mut self.result, "(")?;
        }
        self.write(object)?;
        if needs_parens {
            write!(&mut self.result, ")")?;
        }
        write!(&mut self.result, "[\"{method_name}\"]>")
    }

    fn write_callable(&mut self, return_type: &AST) -> FmtResult {
        write!(&mut self.result, "() => ")?;
        self.write(return_type)
    }

    fn write_assert_function_type(
        &mut self,
        function_name: StringKey,
        arguments: &[KeyValuePairProp],
        return_type: &AST,
    ) -> FmtResult {
        let (actual_expr, needs_default) = self
            .resolver_type_exprs
            .get(&function_name)
            .cloned()
            .unwrap_or_else(|| (format!("typeof {function_name}"), false));
        if needs_default
            || arguments
                .iter()
                .any(|arg| self.ast_uses_default_import(&arg.value))
            || self.ast_uses_default_import(return_type)
        {
            self.ensure_default_import_helper()?;
        }
        self.ensure_assert_helper()?;
        writeln!(
            &mut self.result,
            "// Type assertion validating that `{function_name}` resolver is correctly implemented."
        )?;
        writeln!(
            &mut self.result,
            "// A type error here indicates that the type signature of the resolver module is incorrect."
        )?;
        if arguments.is_empty() {
            write!(
                &mut self.result,
                "/** @flow-no-export @typedef {{__RelayTypeAssert<() => "
            )?;
        } else {
            writeln!(
                &mut self.result,
                "/** @flow-no-export @typedef {{__RelayTypeAssert<("
            )?;
            self.indentation += 1;
            for argument in arguments.iter() {
                self.write_indentation()?;
                write!(&mut self.result, "{}: ", argument.key)?;
                self.write(&argument.value)?;
                writeln!(&mut self.result, ",")?;
            }
            self.indentation -= 1;
            write!(&mut self.result, ") => ")?;
        }
        self.write(return_type)?;
        writeln!(
            &mut self.result,
            ", {actual_expr}>}} __RelayResolverAssert_{function_name} */"
        )
    }

    fn write_generic_type(&mut self, outer: StringKey, inner: &[AST]) -> FmtResult {
        if outer == *LIVE_STATE_TYPE || outer == *RESULT_TYPE_NAME {
            write!(&mut self.result, "import(\"{RELAY_RUNTIME}\").{outer}<")?;
        } else {
            write!(&mut self.result, "{outer}<")?;
        }
        for (i, inner_type) in inner.iter().enumerate() {
            if i > 0 {
                write!(&mut self.result, ", ")?;
            }
            self.write(inner_type)?;
        }
        write!(&mut self.result, ">")
    }
}

fn needs_parens_for_indexed_access(ast: &AST) -> bool {
    match ast {
        AST::Nullable(_) | AST::Union(_) | AST::Callable(_) => true,
        AST::FragmentReference(fragments) => fragments.len() > 1,
        AST::RawType(raw) => {
            let s = raw.lookup();
            s.contains('|') || s.contains('&') || s.contains("=>")
        }
        _ => false,
    }
}
