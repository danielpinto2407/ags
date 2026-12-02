# AGS Project Handoff

Last verified: 2026-12-01

Continuity note for current focus and verified release evidence, not a feature catalog or deployment authority. Product goals live in `product-context.md`, schema/security contracts in `data-contracts.md`, code layout in `architecture-map.md`, workflow in `feature-workflow.md`. Check GitHub for PRs, Supabase for migrations/functions and Vercel for deployments. Update this file only when focus, next step, blocker or verified evidence materially changes. Dated per-PR evidence is archived in `project-status-history.md`; do not re-grow this file with it.

## North Star

Complete and validate the personalized-training path: coach invitation -> member activation -> coach publishes training -> student records performed exercise -> student sees progress.

## Current Focus

- **Current work:** points 1–3 are closed and deployed. Point 4A (coach invitation lifecycle) and the Bogotá execution-day fix are published and active in Production.
- **Local, not pushed (2026-12-01):** commits after `d63e710` centralize the Supabase configuration guard (`requireSupabaseClient`), load role screens lazily (`ScreenBoundary`, initial bundle ~531 kB → ~320 kB, gzip 146.7 → 96.0 kB), move the async state of `StudentProgress`, `CoachStudentWorkoutHistory`, `StudentProfile` and `InvitationAcceptanceScreen` into hooks (`CoachProfile` is the only screen still importing a repository), and add persistent local fixture accounts. Evidence: lint, typecheck, build and Vitest 126/126; local browser check with the fixture accounts of coach, student and super_admin navigation, the loading and retry states, and the full routine → series logging → progress → coach review → comments flow. Not exercised: invitation acceptance screen in the browser and Production.
- **Pushed and deployed (2026-12-01):** `origin/main` is at `d63e710`; GitHub reports Vercel status `success` ("Deployment has completed") and `https://ags-roan-iota.vercel.app/` and `/platform` return HTTP 200. The commits contain the modularity refactor, documentation cleanup and two fixes: comment dates use the Bogotá calendar day (`formatTimestampDate`) and the platform audit list ignores stale responses. Evidence before push: lint, typecheck, build and Vitest 123/123; local browser smoke for the coach routine editor (single day and cycle), student per-series logging, coach review/comments and every platform section; the audit race was reproduced with the old hook and gone with the fix. Production browser behavior of this release was not exercised. No DB changes. A local-only "Smoke Tmp Gym" tenant and an inactive temporary super_admin remain because audit events are append-only.
- **Next step:** in Production (authenticated session), smoke-test this release: coach routine editor, student logging, coach review/comments and the platform sections. Then verify resend/expiry/replay and one real Gmail acceptance, confirm audit events and filters with an authorized super-admin, and validate cross-role denial. Add automatic 365-day audit-event cleanup; keep DNS and tenant capability administration deferred. Continue the technical backlog in `architecture-map.md` ("Known debt").
- **Guardrail:** do not create, publish or complete Production training data for testing without explicit confirmation.
- **Pending definition:** CU-04B biometrics (coach form, metric catalogue, units). Other deferred scope is in `product-context.md`.

## Verified Release Snapshot

- **GitHub:** `main` is at `d63e710` (PRs #27–#37 plus direct commits through the refactor/fixes release). Vercel status for `d63e710`: `success`. Application: `https://ags-roan-iota.vercel.app/`.
- **Supabase Production:** project `ags` (`vmrcwizgluzvsmmkkhnt`) at migrations 001-067; 059–067 applied after the 2026-12-01 parity check. Edge Functions in the repo: `invite-personalized-member`, `accept-personalized-invitation`, `accept-coach-invitation`, `platform-provision-coach`, `set-personalized-member-status`; deployment is confirmed for the two acceptance functions and `platform-provision-coach`.
- **Execution day:** client and server use `America/Bogota` (migrations 059–062). A boundary check confirmed 04:59:59 UTC is still Bogotá 2026-12-01 and 05:00:00 UTC becomes 2026-12-02.
- **Automated evidence:** local pgTAP 354/354 (migrations through 067, last run before this release) and Vitest 123/123.
- **Auth email:** recovery/invitation subjects, tenant logo, palette and fonts are deployed with safe fallback stacks. Gmail/email-client rendering is unverified.
- **Web:** `https://ags-roan-iota.vercel.app/platform` serves the neutral super-admin login. `admin.tugimnasioapp.com` is attached to Vercel but its CNAME is unresolved.
- **Branding/media:** Production browser loaded the gym logo and a student photo from Storage without broken images (manual evidence).

## Missing / Deferred Implementation

- **Invitation lifecycle:** implemented and published. Remaining: authenticated Production regression for resend/expiry/replay, repeated real Gmail acceptance with audit-event verification, and automated cleanup/observability for operational failures.
- **Audit/observability:** migrations 063-067 are published (append-only table, request/actor/tenant/action correlation, tenant/action/request filters, one-year retention metadata). Automatic deletion after retention is pending.
- **Custom production hostname:** add the CNAME `admin` -> `e3e97353b4dc59ce.vercel-dns-017.com.` and verify `admin.tugimnasioapp.com` in Vercel/DNS.
- **Plans/billing:** not implemented; capacity stays governed by existing in-app rules.
- **Tenant capability administration (CU-07/CU-08):** deferred until core stabilization and basic audit are complete; keep fixed base roles, validated per-tenant capabilities, effective-permission RPC/RLS checks, capability audit records and pgTAP/browser cross-tenant tests (UI gating alone is insufficient).
- **Post-publication editing (CU-03):** planned, not implemented (see `data-contracts.md`).
- **CU-04B biometrics:** pending client definition.
- **Technical backlog:** dead code, direct repository calls from screens and the platform repository split are tracked under "Known debt" in `architecture-map.md`.

## Preservation And Safety

- **Local test accounts:** persistent fixtures (`fixture-coach-a`, `fixture-student-a`, `fixture-superadmin`, `fixture-coach-b`, `fixture-student-b` @example.test, tenants `ags` and `gym-b`) are managed by `scripts/dev-fixtures.ps1` and documented in `local-test-accounts.md`. Local only; created 2026-12-01 and verified by API and browser login (coach A, student A, super admin).
- Existing local development accounts, routines and executions are intentionally retained; do not delete or reset them as cleanup. They are not Production data.
- Production data and Auth identities are real. Get explicit approval before test writes, invitation sends or destructive operations.
- `public/ags-glutehouse-icon.png` is a generated redesign, not a faithful conversion of the supplied logo; do not publish it as the approved brand asset.
