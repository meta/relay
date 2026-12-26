/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

use core::fmt;
use std::str::Chars;

use common::Named;
use common::Span;
use intern::Lookup;
use intern::string_key::Intern;
use intern::string_key::StringKey;

use super::primitive::*;
use crate::lexer::TokenKind;

#[derive(
    Clone,
    Debug,
    Eq,
    PartialEq,
    Ord,
    PartialOrd,
    Hash,
    serde::Serialize,
    serde::Deserialize
)]
pub enum ConstantValue {
    Int(IntNode),
    Float(FloatNode),
    String(StringNode),
    Boolean(BooleanNode),
    Null(Token),
    Enum(EnumNode),
    List(List<ConstantValue>),
    Object(List<ConstantArgument>),
}

macro_rules! generate_unwrap_fn {
    ($fn_name:ident,$self:ident,$t:ty,$cv:pat => $result:expr) => {
        pub fn $fn_name(&$self) -> $t {
            match $self {
                $cv => $result,
                other => panic!("expected constant {} but got {:#?}", stringify!($cv), other),
            }
        }
    }
}

impl ConstantValue {
    pub fn span(&self) -> Span {
        match self {
            ConstantValue::Int(value) => value.token.span,
            ConstantValue::Float(value) => value.token.span,
            ConstantValue::String(value) => value.token.span,
            ConstantValue::Boolean(value) => value.token.span,
            ConstantValue::Null(value) => value.span,
            ConstantValue::Enum(value) => value.token.span,
            ConstantValue::List(value) => value.span,
            ConstantValue::Object(value) => value.span,
        }
    }
    pub fn get_string_literal(&self) -> Option<StringKey> {
        match self {
            ConstantValue::String(StringNode { value, .. }) => Some(*value),
            _ => None,
        }
    }

    pub fn get_bool_literal(&self) -> Option<bool> {
        match self {
            ConstantValue::Boolean(BooleanNode { value, .. }) => Some(*value),
            _ => None,
        }
    }

    pub fn get_list_literal(&self) -> Option<&List<ConstantValue>> {
        match self {
            ConstantValue::List(list) => Some(list),
            _ => None,
        }
    }

    generate_unwrap_fn!(unwrap_int, self, i64, ConstantValue::Int(i) => i.value);
    generate_unwrap_fn!(unwrap_float, self, FloatValue, ConstantValue::Float(f) => f.value);
    generate_unwrap_fn!(unwrap_boolean, self, bool, ConstantValue::Boolean(b) => b.value);
    generate_unwrap_fn!(unwrap_string, self, StringKey, ConstantValue::String(s) => s.value);
    generate_unwrap_fn!(unwrap_enum, self, StringKey, ConstantValue::Enum(e) => e.value);
    generate_unwrap_fn!(unwrap_list, self, &List<ConstantValue>, ConstantValue::List(l) => l);
}

impl fmt::Display for ConstantValue {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ConstantValue::Int(value) => f.write_fmt(format_args!("{value}")),
            ConstantValue::Float(value) => f.write_fmt(format_args!("{value}",)),
            ConstantValue::String(value) => {
                if value.token.kind == TokenKind::BlockStringLiteral {
                    f.write_fmt(format_args!("\"\"\"{value}\"\"\""))
                } else {
                    f.write_fmt(format_args!("\"{value}\""))
                }
            }
            ConstantValue::Boolean(value) => f.write_fmt(format_args!("{value}")),
            ConstantValue::Null(_) => f.write_str("null"),
            ConstantValue::Enum(value) => f.write_fmt(format_args!("{value}")),
            ConstantValue::List(value) => f.write_fmt(format_args!(
                "[{}]",
                value
                    .items
                    .iter()
                    .map(|item| item.to_string())
                    .collect::<Vec<String>>()
                    .join(", ")
            )),
            ConstantValue::Object(value) => f.write_fmt(format_args!(
                "{{{}}}",
                value
                    .items
                    .iter()
                    .map(|item| item.to_string())
                    .collect::<Vec<String>>()
                    .join(", ")
            )),
        }
    }
}

#[derive(
    Clone,
    Debug,
    Eq,
    PartialEq,
    Ord,
    PartialOrd,
    Hash,
    serde::Serialize,
    serde::Deserialize
)]
pub struct ConstantArgument {
    pub span: Span,
    pub name: Identifier,
    pub colon: Token,
    pub value: ConstantValue,
}

impl fmt::Display for ConstantArgument {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_fmt(format_args!("{}: {}", self.name, self.value))
    }
}

impl Named for ConstantArgument {
    type Name = StringKey;
    fn name(&self) -> StringKey {
        self.name.value
    }
}

#[derive(
    Clone,
    Debug,
    Eq,
    PartialEq,
    Ord,
    PartialOrd,
    Hash,
    serde::Serialize,
    serde::Deserialize
)]
pub struct IntNode {
    pub token: Token,
    pub value: i64,
}

impl fmt::Display for IntNode {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_fmt(format_args!("{}", self.value))
    }
}

#[derive(
    Clone,
    Debug,
    Eq,
    PartialEq,
    Ord,
    PartialOrd,
    Hash,
    serde::Serialize,
    serde::Deserialize
)]
pub struct FloatNode {
    pub token: Token,
    /// NOTE: we can't just store an f64 here because it doesn't implement Hash, Eq, Ord
    pub value: FloatValue,
    /// Preserve a value, as it was represented in the source
    /// NOTE: this is needed for pretty-printing the AST to ensure we don't change what was in the source
    pub source_value: StringKey,
}

impl fmt::Display for FloatNode {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_fmt(format_args!("{}", self.source_value))
    }
}

#[derive(
    Clone,
    Debug,
    Eq,
    PartialEq,
    Ord,
    PartialOrd,
    Hash,
    serde::Serialize,
    serde::Deserialize
)]
pub struct StringNode {
    pub token: Token,
    /// A quoted literal's source text between the quotes, escape sequences
    /// included, or a block string's lines after the parser removes their
    /// common indentation and the blank lines around them.
    pub value: StringKey,
}

impl StringNode {
    /// The string this literal denotes, or `None` when its stored text does
    /// not determine one: a quoted literal with an invalid escape or an
    /// unpaired UTF-16 surrogate, or a block string with a lone carriage
    /// return.
    pub fn contents(&self) -> Option<String> {
        let text = self.value.lookup();
        match self.token.kind {
            TokenKind::BlockStringLiteral => block_string_contents(text),
            _ => quoted_string_contents(text),
        }
    }
}

fn block_string_contents(text: &str) -> Option<String> {
    let has_lone_carriage_return = text.contains('\r');
    (!has_lone_carriage_return).then(|| text.replace(r#"\""""#, r#"""""#))
}

fn quoted_string_contents(text: &str) -> Option<String> {
    let mut units = Vec::with_capacity(text.len());
    let mut characters = text.chars();
    while let Some(character) = characters.next() {
        let character = match character {
            '\\' => match characters.next()? {
                'u' => {
                    units.push(code_unit(&mut characters)?);
                    continue;
                }
                escaped => unescape(escaped)?,
            },
            character => character,
        };
        units.extend_from_slice(character.encode_utf16(&mut [0; 2]));
    }
    String::from_utf16(&units).ok()
}

fn unescape(escaped: char) -> Option<char> {
    match escaped {
        '"' | '\\' | '/' => Some(escaped),
        'b' => Some('\u{8}'),
        'f' => Some('\u{c}'),
        'n' => Some('\n'),
        'r' => Some('\r'),
        't' => Some('\t'),
        _ => None,
    }
}

fn code_unit(characters: &mut Chars<'_>) -> Option<u16> {
    let digits: String = characters.take(4).collect();
    (digits.len() == 4 && digits.chars().all(|digit| digit.is_ascii_hexdigit()))
        .then(|| u16::from_str_radix(&digits, 16).ok())
        .flatten()
}

impl fmt::Display for StringNode {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_fmt(format_args!("{}", self.value))
    }
}

impl StringNode {
    /// The value escaped as in a regular string literal.
    pub fn escaped_value(&self) -> StringKey {
        if self.token.kind != TokenKind::BlockStringLiteral {
            return self.value;
        }
        let mut escaped = String::with_capacity(self.value.lookup().len());
        for char in self.value.lookup().replace("\\\"\"\"", "\"\"\"").chars() {
            match char {
                '\\' => escaped.push_str("\\\\"),
                '"' => escaped.push_str("\\\""),
                '\n' => escaped.push_str("\\n"),
                '\r' => escaped.push_str("\\r"),
                _ => escaped.push(char),
            }
        }
        escaped.intern()
    }
}

/// Unescapes the value of a regular string literal.
pub fn unescape_string_value(value: &str) -> String {
    let mut unescaped = String::with_capacity(value.len());
    let mut chars = value.chars();
    while let Some(char) = chars.next() {
        if char != '\\' {
            unescaped.push(char);
            continue;
        }
        match chars.next() {
            Some('n') => unescaped.push('\n'),
            Some('r') => unescaped.push('\r'),
            Some('t') => unescaped.push('\t'),
            Some(next @ ('"' | '\\' | '/')) => unescaped.push(next),
            Some(next) => {
                unescaped.push('\\');
                unescaped.push(next);
            }
            None => unescaped.push('\\'),
        }
    }
    unescaped
}

#[derive(
    Clone,
    Debug,
    Eq,
    PartialEq,
    Ord,
    PartialOrd,
    Hash,
    serde::Serialize,
    serde::Deserialize
)]
pub struct EnumNode {
    pub token: Token,
    pub value: StringKey,
}

impl fmt::Display for EnumNode {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_fmt(format_args!("{}", self.value))
    }
}

#[derive(
    Clone,
    Debug,
    Eq,
    PartialEq,
    Ord,
    PartialOrd,
    Hash,
    serde::Serialize,
    serde::Deserialize
)]
pub struct BooleanNode {
    pub token: Token,
    pub value: bool,
}

impl fmt::Display for BooleanNode {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_fmt(format_args!(
            "{}",
            if self.value { "true" } else { "false" }
        ))
    }
}

#[derive(
    Copy,
    Clone,
    Eq,
    PartialEq,
    Ord,
    PartialOrd,
    Hash,
    serde::Serialize,
    serde::Deserialize
)]
pub struct FloatValue(u64);

impl FloatValue {
    pub fn new(v: f64) -> Self {
        Self(v.to_bits())
    }

    pub fn as_float(self) -> f64 {
        f64::from_bits(self.0)
    }
}

impl fmt::Debug for FloatValue {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_fmt(format_args!("{}", self.as_float()))
    }
}

impl fmt::Display for FloatValue {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_fmt(format_args!("{}", self.as_float()))
    }
}

impl std::convert::From<i64> for FloatValue {
    fn from(value: i64) -> Self {
        FloatValue::new(value as f64)
    }
}

#[derive(Clone, Debug, Eq, PartialEq, Ord, PartialOrd, Hash)]
pub struct DefaultValue {
    pub span: Span,
    pub equals: Token,
    pub value: ConstantValue,
}

impl fmt::Display for DefaultValue {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_fmt(format_args!("{}", self.value))
    }
}

#[cfg(test)]
mod tests {
    use common::SourceLocationKey;

    use super::*;
    use crate::TypeSystemDefinition;
    use crate::parse_schema_document;

    fn contents(arguments: &str) -> Vec<Option<String>> {
        let document = parse_schema_document(
            &format!("scalar S @d({arguments})"),
            SourceLocationKey::generated(),
        )
        .expect("parse schema");
        let TypeSystemDefinition::ScalarTypeDefinition(scalar) = &document.definitions[0] else {
            panic!("expected a scalar definition");
        };
        scalar.directives[0]
            .arguments
            .as_ref()
            .expect("directive has arguments")
            .items
            .iter()
            .map(|argument| match &argument.value {
                ConstantValue::String(string) => string.contents(),
                other => panic!("expected a string, got {other:?}"),
            })
            .collect()
    }

    #[test]
    fn quoted_literals_resolve_escapes() {
        assert_eq!(
            contents(r#"a: "a\"b\\c\/d\ne\u0041", b: "\uD83D\uDE00", c: "😀""#),
            [
                Some("a\"b\\c/d\neA".to_owned()),
                Some("😀".to_owned()),
                Some("😀".to_owned()),
            ]
        );
    }

    #[test]
    fn unpaired_surrogates_have_no_contents() {
        assert_eq!(
            contents(r#"a: "\uD83D", b: "\uDE00\uD83D", c: "\uD83Dx""#),
            [None, None, None]
        );
    }

    #[test]
    fn block_strings_keep_backslashes_except_before_triple_quotes() {
        assert_eq!(
            contents(r#"a: """a\nb\uD83D\uDE00""", b: """a\"""b""""#),
            [
                Some(r#"a\nb\uD83D\uDE00"#.to_owned()),
                Some(r#"a"""b"#.to_owned()),
            ]
        );
    }

    #[test]
    fn block_strings_dedent_lines_split_at_lf_and_crlf() {
        assert_eq!(
            contents("a: \"\"\"\n    a\n      b\n\"\"\", b: \"\"\"\r\n    a\r\n      b\r\n\"\"\""),
            [Some("a\n  b".to_owned()), Some("a\n  b".to_owned())]
        );
    }

    #[test]
    fn block_strings_with_a_lone_carriage_return_have_no_contents() {
        assert_eq!(contents("a: \"\"\"a\rb\"\"\""), [None]);
    }
}
