---
description: "Audit AGS reuse, dead code, docs, skills, prompts and project status"
agent: "agent"
argument-hint: "Optional scope: code, docs, skills or full"
---

Audit one scope or the full workspace without changing it first.

Check:
- Every component/import/export has real usages and no obsolete implementation remains.
- Existing primitives, hooks, repositories and domain functions are reused; no duplicated guards such as `requireClient`.
- No non-test `src/` file exceeds 300 lines; screens consume hooks instead of calling repositories (compare with "Known debt" in `architecture-map.md` and update that list).
- Unused exports/files (import search, including tests) and bundle-size opportunities such as lazy-loaded screens.
- Screens do not call Supabase, `fetch`, or browser storage directly.
- Mutations remain in hooks/repositories/Edge Functions.
- Instructions, skill references, project status and prompts agree with the code, migrations and tests; list every contradiction (for example per-series versus per-exercise logging).
- Positive and near-miss task prompts remain discoverable and no prompt duplicates another single-purpose workflow.
- `docs/` and temporary test data are excluded.

Return findings by severity with exact file references, then a short cleanup plan. Do not edit until the findings are approved unless the task explicitly asks for implementation.
