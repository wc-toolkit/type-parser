---
"@wc-toolkit/type-parser": patch
---

Fix `parsedType` output for several type shapes (fixes #40):

- Arrays of unions and function types are parenthesized, so `Target[]` becomes `('_blank' | '_self')[]`.
- String literals are escaped, so values with quotes, backslashes, or newlines stay valid TypeScript.
- Bigint literals are emitted as `10n` instead of `[object Object]`.
- Function types render their call signature, such as `(value: string) => string`, instead of `{  }`.
- Mapped type properties such as `Record<"x" | "y", Target>` expand to their value types instead of the alias name.
