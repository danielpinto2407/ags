---
description: "Use when validating, reviewing, closing or deploying AGS changes. Covers reproducible local checks and browser evidence."
applyTo: ["src/**/*.test.ts", "src/**/*.test.tsx", "supabase/tests/**/*.sql", "scripts/**/*"]
---

# AGS Validation and Closeout

- Run `npm run lint`, `npm run typecheck`, `npm run build`, focused/full Vitest and relevant pgTAP.
- For frontend behavior, verify one happy path and the cheapest failure/empty/loading state that could disconfirm the change.
- Use the persistent local fixture accounts documented in `references/local-test-accounts.md` (`scripts/dev-fixtures.ps1 -Action ensure|status|reset-data`). Create a throwaway account (`scripts/dev-test-user.ps1`) only for a one-off need and delete it afterwards. Run `reset-data` after tests that create workout data.
- Do not claim browser, email or production behavior unless it was directly observed.
- Production writes require explicit approval. Separately verify GitHub, Supabase and Vercel state.
- Do not commit `docs/`, secrets, local sessions, generated dumps or test output.
- Close with changed files, validation evidence, residual risk and the next concrete step.
