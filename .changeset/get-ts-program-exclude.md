---
"@wc-toolkit/type-parser": minor
---

Add an optional `exclude` argument to `getTsProgram()` to skip files when parsing types, such as stories or tests that the Custom Elements Manifest analyzer excludes. Patterns are resolved relative to the current working directory, like `globs`.
