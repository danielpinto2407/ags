---
description: "Use when validating, reviewing, closing or deploying AGS changes. Covers reproducible local checks and browser evidence."
applyTo: ["src/**/*.test.ts", "src/**/*.test.tsx", "supabase/tests/**/*.sql", "scripts/**/*"]
---

# AGS Validation and Closeout

- Run `npm run lint`, `npm run typecheck`, `npm run build`, focused/full Vitest and relevant pgTAP.
- For frontend behavior, verify one happy path and the cheapest failure/empty/loading state that could disconfirm the change.
- Use local browser accounts only; delete temporary users/profiles unless the user explicitly asks to retain them.
- Do not claim browser, email or production behavior unless it was directly observed.
- Production writes require explicit approval. Separately verify GitHub, Supabase and Vercel state.
- Do not commit `docs/`, secrets, local sessions, generated dumps or test output.
- Close with changed files, validation evidence, residual risk and the next concrete step.
