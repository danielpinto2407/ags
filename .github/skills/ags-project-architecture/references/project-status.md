# AGS Project Handoff

Last verified: 2026-12-01

Continuity note for current focus and verified release evidence, not a feature catalog or deployment authority. Product goals live in `product-context.md`, schema/security contracts in `data-contracts.md`, code layout in `architecture-map.md`, workflow in `feature-workflow.md`. Check GitHub for PRs, Supabase for migrations/functions and Vercel for deployments. Update this file only when focus, next step, blocker or verified evidence materially changes. Dated per-PR evidence is archived in `project-status-history.md`; do not re-grow this file with it.

## North Star

Complete and validate the personalized-training path: coach invitation -> member activation -> coach publishes training -> student records performed exercise -> student sees progress.

## Current Focus

- **Current work:** points 1–3 are closed and deployed. Point 4A (coach invitation lifecycle) and the Bogotá execution-day fix are published and active in Production.
- **Committed locally, not pushed (2026-12-01):** modularity refactor (all non-test `src/` files ≤300 lines; routine repository split into services; `CoachProgramRoutine` and `PlatformEquipmentAdmin` delegated to hooks/sections), documentation cleanup (`copilot-instructions.md` with the model-recommendation step, `architecture-map.md`, `ags-implementar` prompt, rewritten checklist) and two fixes: comment dates now use the Bogotá calendar day (`formatTimestampDate`) and the platform audit list ignores stale responses. Evidence: lint, typecheck, build and Vitest 123/123 pass; local browser smoke passed for the coach routine editor (single day and cycle), student logging per series, coach review/comments and every platform section (tenants, equipment, coaches, audit); the audit race was reproduced with the old hook and gone with the fix. Not exercised: Production. No DB changes. A local-only "Smoke Tmp Gym" tenant and an inactive temporary super_admin remain because audit events are append-only.
- **Next step:** commit and push the refactor/docs after review, then confirm the Vercel deployment for `dcdb16f`. In Production, verify resend/expiry/replay and one real Gmail acceptance, confirm audit events and filters with an authorized super-admin, and validate cross-role denial. Add automatic 365-day audit-event cleanup; keep DNS and tenant capability administration deferred.
- **Guardrail:** do not create, publish or complete Production training data for testing without explicit confirmation.
- **Pending definition:** CU-04B biometrics (coach form, metric catalogue, units). Other deferred scope is in `product-context.md`.

## Verified Release Snapshot

- **GitHub:** `main` contains PRs #27–#37 (latest PR merge `a8b7875`) and commits `b4d1999`, `dcdb16f`. Application: `https://ags-roan-iota.vercel.app/`; Vercel status for `dcdb16f` needs confirmation from an authenticated session.
- **Supabase Production:** project `ags` (`vmrcwizgluzvsmmkkhnt`) at migrations 001-067; 059–067 applied after the 2026-12-01 parity check. Edge Functions in the repo: `invite-personalized-member`, `accept-personalized-invitation`, `accept-coach-invitation`, `platform-provision-coach`, `set-personalized-member-status`; deployment is confirmed for the two acceptance functions and `platform-provision-coach`.
- **Execution day:** client and server use `America/Bogota` (migrations 059–062). A boundary check confirmed 04:59:59 UTC is still Bogotá 2026-12-01 and 05:00:00 UTC becomes 2026-12-02.
- **Automated evidence:** local pgTAP 354/354 (migrations through 067) and Vitest 122/122.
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
- **Technical backlog:** dead code, repeated guards, direct repository calls from screens and bundle size are tracked under "Known debt" in `architecture-map.md`.

## Preservation And Safety

- Existing local development accounts, routines and executions are intentionally retained; do not delete or reset them as cleanup. They are not Production data.
- Production data and Auth identities are real. Get explicit approval before test writes, invitation sends or destructive operations.
- `public/ags-glutehouse-icon.png` is a generated redesign, not a faithful conversion of the supplied logo; do not publish it as the approved brand asset.
