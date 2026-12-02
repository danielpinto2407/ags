# AGS Project Handoff

Last verified: 2026-12-01

Continuity note for current focus and verified release evidence, not a feature catalog or deployment authority. Product goals live in `product-context.md`, schema/security contracts in `data-contracts.md`, code layout in `architecture-map.md`, workflow in `feature-workflow.md`. Check GitHub for PRs, Supabase for migrations/functions and Vercel for deployments. Update this file only when focus, next step, blocker or verified evidence materially changes. Dated per-PR evidence is archived in `project-status-history.md`; do not re-grow this file with it.

## North Star

Complete and validate the personalized-training path: coach invitation -> member activation -> coach publishes training -> student records performed exercise -> student sees progress.

## Current Focus

- **Current work:** points 1–3 are closed and deployed. Point 4A (coach invitation lifecycle) and the Bogotá execution-day fix are published and active in Production.
- **Local, not pushed (2026-12-02):** `platformEquipmentRepository` was split into `platformTenantRepository`, `platformCoachRepository`, `platformAuditRepository` and an equipment-only `platformEquipmentRepository`, with the platform types moved to `src/domain/platform.ts` (a contract test now forbids any `@/data/` import in screens). Dead code removed: `ExerciseDetailModal`, `utcDateInputValue`, and the unused `SingleDayProgram`/`CycleDay`/`CycleProgram`/`TrainingProgram` types plus `validateCycleProgram` (and their tests). `CoachProfile` no longer imports a repository: WhatsApp and gym-branding state moved to `useCoachWhatsappSettings` and `useCoachGymBranding`, palette rules to `src/domain/coachBranding.ts`. Evidence: lint, typecheck, build and Vitest 126/126; local browser checks with fixture accounts (Coach A profile: description, WhatsApp, palette validation; super admin: tenants, equipment create/rename/archive/restore, coaches list through the Edge Function, audit filters). Not exercised: logo/avatar uploads, tenant create, coach invitation send/resend/cancel after the split, and Production. Left behind locally: one archived test option in `gym-b`.
- **Pushed and deployed (2026-12-01):** `origin/main` is at `36310ed`; GitHub reports Vercel status `success` ("Deployment has completed"), `/` and `/platform` return HTTP 200, and the live main bundle is ~320 kB with 40 lazy chunks. The release contains the modularity refactor, documentation cleanup, persistent local test fixtures and these code changes: comment dates on the Bogotá calendar day (`formatTimestampDate`), platform audit list ignoring stale responses, centralized `requireSupabaseClient`, lazy role screens (`ScreenBoundary`, initial bundle ~531 kB → ~320 kB, gzip 146.7 → 96.0 kB), and the async state of `StudentProgress`, `CoachStudentWorkoutHistory`, `StudentProfile` and `InvitationAcceptanceScreen` moved into hooks.
- **Evidence before push:** lint, typecheck, build and Vitest 126/126; local browser checks with the fixture accounts (coach, student and super_admin navigation, loading and retry states, routine → series logging → progress → coach review → comments, every platform section); the audit race was reproduced with the old hook and gone with the fix. Not exercised: the invitation acceptance screen in the browser, and Production browser behavior. No DB changes. A local-only `gym-b` tenant (formerly "Smoke Tmp Gym") and an inactive temporary super_admin remain because audit events are append-only.
- **Next step:** in Production (authenticated session), smoke-test this release: coach routine editor, student logging, coach review/comments and the platform sections. Then verify resend/expiry/replay and one real Gmail acceptance, confirm audit events and filters with an authorized super-admin, and validate cross-role denial. Add automatic 365-day audit-event cleanup; keep DNS and tenant capability administration deferred. Continue the technical backlog in `architecture-map.md` ("Known debt").
- **Guardrail:** do not create, publish or complete Production training data for testing without explicit confirmation.
- **Pending definition:** CU-04B biometrics (coach form, metric catalogue, units). Other deferred scope is in `product-context.md`.

## Verified Release Snapshot

- **GitHub:** `main` is at `36310ed` (PRs #27–#37 plus direct commits through this release). Vercel status for `36310ed`: `success`. Application: `https://ags-roan-iota.vercel.app/`.
- **Supabase Production:** project `ags` (`vmrcwizgluzvsmmkkhnt`) at migrations 001-067; 059–067 applied after the 2026-12-01 parity check. Edge Functions in the repo: `invite-personalized-member`, `accept-personalized-invitation`, `accept-coach-invitation`, `platform-provision-coach`, `set-personalized-member-status`; deployment is confirmed for the two acceptance functions and `platform-provision-coach`.
- **Execution day:** client and server use `America/Bogota` (migrations 059–062). A boundary check confirmed 04:59:59 UTC is still Bogotá 2026-12-01 and 05:00:00 UTC becomes 2026-12-02.
- **Automated evidence:** local pgTAP 354/354 (migrations through 067, last run before this release) and Vitest 126/126.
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
- **Technical backlog:** the remaining debt (rename `PlatformEquipmentAdmin`, narrow test-only domain exports, add automated browser tests) is tracked under "Known debt" in `architecture-map.md`.

## Preservation And Safety

- **Local test accounts:** persistent fixtures (`fixture-coach-a`, `fixture-student-a`, `fixture-superadmin`, `fixture-coach-b`, `fixture-student-b` @example.test, tenants `ags` and `gym-b`) are managed by `scripts/dev-fixtures.ps1` and documented in `local-test-accounts.md`. Local only; created 2026-12-01 and verified by API and browser login (coach A, student A, super admin).
- Existing local development accounts, routines and executions are intentionally retained; do not delete or reset them as cleanup. They are not Production data.
- Production data and Auth identities are real. Get explicit approval before test writes, invitation sends or destructive operations.
- `public/ags-glutehouse-icon.png` is a generated redesign, not a faithful conversion of the supplied logo; do not publish it as the approved brand asset.
