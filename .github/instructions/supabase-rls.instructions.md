---
description: "Use when editing Supabase migrations, SQL, RLS, RPCs, Edge Functions or data repositories in AGS."
applyTo: ["supabase/**/*.sql", "supabase/functions/**/*.ts", "src/data/**/*.ts"]
---

# AGS Supabase and RLS

- Keep privileged credentials and Auth Admin operations only in trusted Edge Functions.
- Browser repositories send data and receive typed results/errors; never accept role or tenant as a trusted identity claim.
- Obtain the Supabase client with `requireSupabaseClient()` from `src/data/supabase/client.ts`; do not write a new "not configured" guard (enforced by `sharedUiContract.test.ts`).
- The client is typed with `Database` from `src/data/supabase/database.ts`. After any schema/RPC migration run `npm run db:types` against the local stack and commit `database.types.ts` (generated, never edit by hand; CI fails when it is stale). Declare NULL-accepting RPC parameters and trigger-filled columns as overrides in `database.ts`, not with casts at call sites.
- pgTAP dates must use the same calendar as the function under test: `America/Bogota` (all current RPCs; the UTC-dated legacy RPCs were dropped in migration 071).
- Test RLS and RPC behavior locally with the persistent fixtures in `references/local-test-accounts.md` (tenant A and tenant B accounts, super admin), in addition to pgTAP.
- Preserve tenant, actor, profile status and server authorization on every mutation.
- Never rewrite applied migrations. Make migrations additive or use an explicit reviewed migration for replacement/removal.
- Update pgTAP for allow/deny, cross-tenant isolation, suspended tenants, state transitions and idempotency.
- Run local migration/tests before remote operations. Production migration or function deployment requires explicit approval.
- Validate both success and failure paths: loading, permission denied, not found, expired, suspended and duplicate state.
