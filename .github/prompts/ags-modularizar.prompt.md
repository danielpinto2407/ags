---
description: "Modularize one AGS screen or component without behavior changes"
agent: "agent"
argument-hint: "Screen, component or folder to modularize"
---

First use the AGS architecture skill and read only the local owner, nearby tests and direct caller/callee. Create one falsifiable hypothesis and one cheap discriminating check.

Extract only the smallest responsibility section that improves maintainability: pure rules to `src/domain/` (with a unit test), async state and mutations to a hook, presentation to props-driven components. Preserve public props, handlers and repository APIs. Reuse existing primitives. Remove obsolete JSX/imports/exports immediately and search all call sites. Every non-test file must end at or below 300 lines.

Audit reuse and dead code: import/type/usage search, duplicate implementation search, no orphan exports, no hidden legacy branches, no SDK calls in presentational components. Do not deploy or change SQL.

After the first edit, run the narrowest behavior, typecheck or lint validation before any broad exploration or follow-up edit.
