---
description: "Prepare or execute an AGS deployment only after explicit approval"
agent: "agent"
argument-hint: "Frontend, migrations or Edge Functions"
---

Before any mutation, verify git status, uncommitted `docs/`, commit/branch state, migration parity and Edge Function changes.

Use this order:
1. Report exact deployment scope.
2. Stop for explicit approval before migrations, functions or push.
3. Deploy migrations/functions before frontend only if the new frontend depends on them.
4. Push once and verify Vercel output.
5. Run a read-only or throwaway-account smoke test.

Never chain dependent mutations without stopping on a failure. Never deploy `docs/` or temporary test data.

Post-deploy, verify the exact bundle/commit, one happy path, and the cheapest failure/permission state; clean temporary accounts/data and distinguish observed evidence from untested email/browser behavior.
