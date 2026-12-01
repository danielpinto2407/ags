# AGS Feature Workflow

## Before Editing

1. Identify the use case (`CU-00` through `CU-10`) and acceptance behavior. Current product priority is the personalized-training path: CU-01B invitations, CU-02 tenant-owned exercise data, the CU-03 cycle/progression extension, CU-04 actual workout recording, CU-04C coach workout review, then CU-04B biometrics and student progress. Group classes (proposed CU-10) are deferred.
2. Identify actor, tenant scope, permissions, affected screen, entities, and state transitions.
3. Decide whether data is local, persisted, asynchronous, offline, or server-backed.
4. Search existing components, hooks, domain functions, repository methods, types, and styles before creating anything.
5. State one local hypothesis about the controlling code path and one focused validation check.
6. Read `project-status.md` to understand implemented versus planned behavior before defining scope.
7. For user-facing work, read `ux-ui-practice.md`; identify the task flow, relevant empty/error/loading/permission states, chosen interaction pattern, and a task-based UI check before composing the screen.

## Implementation Order

1. Add or update domain types and pure functions.
2. Add repository contract and local implementation.
3. Add persistence and payload validation when needed.
4. Add a hook for shared state, subscriptions, or async workflow.
5. Compose the feature screen.
6. Add loading, success, empty, error, offline, and permission states.
8. Wire navigation and feature flags after the feature works independently.
9. Reuse existing components and visual tokens, then validate the role flow and responsive/accessibility states described in `ux-ui-practice.md`.

When a feature is being migrated from mocks to Supabase, retain an explicit mock adapter and add a Supabase adapter behind the same repository contract. Select exactly one source per run, preserve typed loading/error behavior, and test the use case against local Supabase before removing its mock path. Never hide a Supabase failure by returning mock data.

For CU-02 and CU-03, trace the full exercise contract through library -> published assignment -> student routine/detail. Keep tenant equipment options as a tenant-scoped reference catalogue, editable only by authorized platform administration in CU-07 and selectable by coaches in CU-02. Do not implement machine composition, brand/model specifications, serial inventory or maintenance checklists in this slice. Preserve the video reference and every instructional field; keep assignment prescription overrides separate from catalog defaults and freeze the published content/version.

For the newly requested CU-03/04/04C/04B scope, implement in this order: (1) migrate CU-03 to one unified `SINGLE_DAY`/`CYCLE` model. A selected `SINGLE_DAY` routine takes precedence for that date. `CYCLE` contains N ordinal slots with one routine and per-exercise integer progression per slot; each slot has at most `1 + additionalCycleRepeats` attempts and can be selected out of order. An incomplete close consumes that slot's attempt but does not advance progression; only completed executions progress it. (2) Persist executions only when the first exercise is marked complete with valid actual reps/load; Play and an incomplete exercise draft do not consume the daily start. Enforce one started execution per student/calendar date across both modes, same-day resume only, and immutable end-of-day closure. Derive progress from completed exercises / prescribed exercises. (3) Persist one actual reps/load/completion record per exercise regardless of prescribed set count, plus RIR/RPE per exercise separately from targets; use separate slider-style bars with visible bounds/current values. (4) Add CU-04C coach review using existing execution/performance records: first enforce coach + student + assignment ownership in RLS, then add a read-only dated list under student detail and an exercise-level prescription-versus-actual view with derived percentage, status, and truthful empty/incomplete states. Add a bidirectional plain-text comment thread attached to each exact workout execution, not to the reusable routine or cycle slot. Only the active assigned coach and the owning student in the same active tenant may list/create comments. Store author, timestamp, tenant, and execution reference; reject empty/oversized/HTML content, prevent cross-tenant reads/writes, and keep other authors' comments immutable. Display comments in chronological order in both coach and student workout views. Tell students their assigned coach can review the records. Keep the first view to list + selected-workout detail; defer charts, exports, and trend claims. Do not duplicate or mutate progress data. (5) Define the pending biometric form, metric catalogue/units, and coach-write/student-own-read permissions for the separate CU-04B flow. (6) Add pgTAP/RLS and domain tests for migration fidelity, both programming modes, single-day precedence, concurrent daily-start enforcement, closure, slot attempts/progression, exercise-derived progress, coach owner/assignment/tenant allow-deny reads, read-only behavior, student visibility disclosure, and valid biometric metric boundaries before screen work. The currently deployed execution RLS must be checked for assignment `coach_id`, not only the student's `coach_id`. (7) Surface unified coach programming, student routine choice/execution, actual-performance logging, coach workout review, then biometric/profile history. Keep prescriptions, actual exercise performance, and biometrics in separate records; retain legacy per-set rows only as history during transition.

### CU-03 Implementation Tasks

Execute this work incrementally as a migration from the deployed date-bound schema to one unified programming model:

1. **Baseline and migration inventory.** Capture regression tests for existing data/security invariants, then inventory draft/published assignments, ordered items, exercise snapshots, ownership, and dates. Define an idempotent backfill mapping each historical assignment to `SINGLE_DAY` mode without losing prescriptions or history. Treat the current UI behavior as migration input, not a parallel feature to preserve.
2. **Add the pure plan model.** Represent the discriminated modes `SINGLE_DAY` and `CYCLE`. Single-day mode has one scheduled date and one routine. Cycle mode has N ordered cycle-day slots, each with a routine and per-exercise integer rep/load increments plus `lbs` or `kg`. Store additional cycle repeats separately; total iterations equal one authored iteration plus the additional count. Test mode validation, N slot coverage, independent progression by slot/exercise, integer arithmetic, unit preservation, deterministic repeat targets, and historical mapping.
3. **Apply the confirmed cycle advancement rule.** Each slot has its own attempt number and may be selected out of order, up to `1 + additionalCycleRepeats`. A `CLOSED_INCOMPLETE` execution consumes its attempt; only `COMPLETED` executions advance that slot's progression count. A subsequent attempt after an incomplete close keeps the same target.
4. **Model student executions and progress.** Store one actual reps/load/completion record per exercise regardless of prescribed set count. Create an execution only when the first exercise is marked complete with valid actual reps/load; opening the routine or saving an incomplete exercise does not consume the day. Enforce at most one started execution per student/local date across modes; resume only on its start date. At day end, close incomplete execution as `CLOSED_INCOMPLETE`, freeze actual records/progress, and disallow resume/edit; the next date allows a new start. Progress derives from completed exercises / prescribed exercises.
5. **Design persistence and cutover.** Add versioned plan/slot/routine/execution/check records and an idempotent backfill from `routine_assignments`/items into `SINGLE_DAY`. Preserve tenant/coach/student ownership, published snapshots, and historical dates. At cutover, all routine reads/writes use the unified model; retire old date-bound UI and stop creating legacy records. Migration and writes must be atomic.
6. **Add database security and tests.** Define grants/RLS/constraints for each mode, cycle slot ordering/coverage, per-exercise increments/units, unique set records per execution/item/set number, one start per student/day, closed execution immutability, and valid ownership. Add allow/deny tests for coach/student scope, draft privacy, migration fidelity, concurrent starts, same-day resume, end-of-day closure/frozen progress, next-day eligibility, slot attempt exhaustion, and progression by completed executions only.
7. **Add typed repositories and the UI.** Save/publish either mode through the same plan repository. Coach selects the single date or cycle mode; in cycle mode enters N days and authors one routine/progression per cycle-day slot. Student sees calendar/week selector, “Lo que ya hiciste hoy”, and available routines; the date records execution history and does not determine the cycle slot. Keep the one-routine-per-calendar-day, same-day resume, end-of-day close, blocked second start, and next-day allowance behaviors.
8. **Verify and release.** Run domain/unit tests, typecheck/lint/build and local pgTAP; validate backfill ownership/snapshots and rollback readiness; browser-check both coach modes and student flows, out-of-order slot choices, one start per day including concurrent requests, day-end close/frozen progress, next-day start eligibility, progress persistence, and responsive states. Cut over and remove old routine paths only after migration checks pass.

Do not begin CU-04 persistence until CU-03 plan/slot progression and generated prescriptions are stable; student performance must reference the published routine version/slot without modifying its targets.

Published-program editing is a planned CU-03 capability: allow a coach to change a `SINGLE_DAY` assignment only before its first execution, and allow changes to an individual `CYCLE` slot only while that slot has no execution. A slot with any started, completed, or closed-incomplete execution and its prescription are immutable. After the first execution in a cycle, freeze slot count, ordering, and additional-repeat count; untouched slots can still be edited. Enforce this in one trusted, transactional RPC and serialize the coach edit with the student's execution start using the same parent/slot lock order. Recheck execution existence after locking; reject if start won, and ensure the student sees the edited prescription only if the edit won before start. Test both race outcomes, draft/published authorization, and preservation of historical prescriptions and exercise snapshots. This is direct scoped editing, not a separate review/version workflow.

CU-02 uses two sources: a cross-tenant curated catalog that clients can read but never edit, and a tenant-owned library with CRUD for active authorized coaches. Copying a catalog entry creates an independent tenant-owned snapshot with source provenance; it does not create a live link. Archive instead of hard-delete by default so future assignment/history references remain valid. Current `coach_admin` is the coach UI role; do not invent a separate `coach` database role without defining and testing its permission mapping. Keep enum values stable in storage and Spanish labels in UI. Production catalog records belong in reviewed, idempotent migrations; `supabase/seed.sql` is local-only and must not be applied to Production. CU-02 currently uses Supabase directly; do not add a parallel mock adapter unless an explicit demo mode is requested.

Recommended CU-02 slice order: (1) separate exercise definition from prescription types with an explicit legacy mapper; (2) add global catalog and tenant-owned schema, constraints, grants, archive/provenance, and RLS; (3) add pgTAP allow/deny and cross-tenant copy-isolation tests; (4) add stable seed data; (5) add repository contract and Supabase adapter; (6) implement search/filter and shared/read-only versus gym-owned UI, then create/edit/copy/archive flows; (7) verify coach and member roles, inactive/suspended cases, reload persistence, and phone/full responsive layouts. CU-03 assignment snapshots must retain the chosen definition when the catalog or gym copy changes later.

## CU-07 Super-Admin Platform Implementation Plan

Implement CU-07 incrementally; do not turn the first equipment module into a monolithic administration screen.

### Phase 1 — Platform shell and shared primitives

1. Replace the existing super-admin “panel in preparation” state with a dedicated `PlatformEquipmentAdmin` shell only after extracting reusable platform composition.
2. Add shared platform components: tenant selector/search, tenant summary, status badge, resource table/list, create/edit form, archive/restore action, confirmation dialog, loading/empty/error/success states, and reload control.
3. Keep the shell neutral and operational; it should not inherit tenant branding or coach/student navigation. Reuse `TenantLoadingIndicator`, zinc surfaces, brand primary tokens and the existing accessible focus/error patterns.
4. Add platform navigation states such as `platformTenants`, `platformEquipment`, `platformThemes`, `platformFeatures`, `platformUsers`, `platformPlans` and `platformAudit` only when each slice is implemented.

### Phase 2 — Tenant and profile administration

1. Add tenant list/detail repository operations for active/suspended tenants.
2. Implement create tenant, edit name/subdomain/description/status and view tenant metadata. Subdomain changes require explicit confirmation and a DNS/link compatibility check.
3. Add active/inactive coach and platform profile administration. Never let the browser choose role or `tenant_id`; validate and derive both server-side.
4. Reuse profile data mapping and active/suspended state components. Do not expose service-role keys or cross-tenant records in browser queries.

### Phase 3 — Basic audit and operational evidence

1. Add append-oriented audit records for trusted super-admin tenant/coach mutations and invitation lifecycle outcomes: PENDING, ACCEPTED, CANCELLED, EXPIRED and FAILED.
2. Record actor profile, tenant where applicable, action, target, timestamp and safe before/after metadata; never store passwords, tokens, secrets or raw sensitive payloads.
3. Add minimal Edge Function and repository error logging with enough correlation fields to diagnose resend/reinvite, provisioning and profile/tenant failures.
4. Add a small chronological super-admin audit view using existing platform list/status states. It must enforce super-admin and tenant-scope policies even though the initial UI is read-only.
5. Add pgTAP coverage for actor/tenant scope and cross-tenant denial, plus Vitest coverage for action mapping and safe metadata serialization.
6. Do not implement the configurable role/capability matrix in this phase; audit only what already exists.

### Phase 4 — Tenant capability and permission matrix

1. Keep base persisted roles: `super_admin`, `coach_admin`, `user_personalized`, `user_general`. Do not create a persistent role for every gym-specific variation.
2. Define tenant capabilities as independent feature flags/capabilities: routines, exercise library, assigned-student management, workout logging, coaching review, WhatsApp, workout analytics, biometrics and future group classes.
3. Store only the tenant overrides that differ from the base role, or a complete capability package per tenant with explicit defaults and versioning. Prefer a simple table or JSON contract with validated keys over a role-editor that creates arbitrary SQL/RLS permissions.
4. Add super-admin UI to view and toggle capabilities for each tenant. Use existing platform tenant selector, status badges, resource list and feedback components.
5. The coach and student navigation consume effective capabilities, but only as presentation hints. Every mutation and read remains guarded by profile status, tenant ownership, role capability and tenant feature availability on the server.
6. Enforce the effective matrix in `private.current_profile_has_capability`, a dedicated tenant feature helper or one combined server helper. Do not trust browser-supplied role, tenant or capability values.
7. Add pgTAP for super-admin changes, coach/member denial, cross-tenant isolation, suspended tenant denial, default inheritance and capability toggles.
8. Add a static Vitest contract and browser role tests for tenant A enabled/disabled, tenant B independent, inactive profile and role mismatch.
9. Audit every capability toggle with actor, tenant, capability, before/after value, timestamp and safe metadata.

### Phase 5 — Tenant theme and features

1. Reuse `src/domain/tenant.ts` validators and tenant theme mapping. Add a typed repository and controlled preview for logo, colors and body/display fonts.
2. Preserve existing themes when upgrading legacy tenants and show a neutral fallback for missing or suspended tenants.
3. Implement feature flags for personalized routines, workout timer, load tracking, WhatsApp, and future group classes separately from plan identifiers. Backend authorization remains independent of UI visibility.
4. Keep capacity `max_clients` visible or deferred explicitly; current personalized invitations and executions do not enforce it.

### Phase 6 — Tenant equipment options

1. Persist `tenant_equipment_options` per tenant with stable ID, ordered name, active/archive state and audit timestamps.
2. Seed current equipment labels for existing and future tenants through migration/backfill only. Do not seed personal data or overwrite super-admin changes.
3. Build `platformEquipmentRepository` and the reusable option-manager form around it.
4. Integrate active equipment options into the coach exercise create/edit form. Store exercise equipment keys independently of tenant display labels and freeze existing exercise snapshots when a label is renamed or archived.
5. Renaming must not change historical assignment snapshots; archiving removes an option from future selection but does not remove it from existing exercise records/history.

### Phase 7 — Plans and billing preparation

1. Add a typed plan catalogue only after the commercial model is confirmed.
2. Distinguish plan entitlements from mutable feature overrides.
3. Defer payment gateway, invoices and transactions until a provider/model is selected. Do not model mock billing state as real billing.

### Phase 8 — Extended audit and operational evidence

1. Add broader platform audit coverage for gym/theme/equipment/profile/feature actions after the basic audit baseline proves useful.
2. Record actor, tenant, action, target, timestamp and safe before/after metadata; never store secrets or sensitive full payloads.
3. Add filters and chronological detail views using shared platform list patterns.
4. Provide status, reload and permission-denied states without exposing another tenant's records.

### Reusable implementation boundaries

- `src/domain/platform*.ts`: pure types and validation.
- `src/data/platform*.ts`: typed Supabase repositories.
- `src/app/platform/`: platform shell, navigation and tenant selection state.
- `src/screens/platform/`: role composition only.
- `src/components/platform/`: tenant selector, resource list/table, status badge, archive/restore confirmation, option manager, form shell and feedback states.
- Supabase migrations: constraints, RLS, grants, RPCs and idempotent backfills.
- pgTAP: super-admin allow/deny, tenant isolation, suspension, archive/restore and audit coverage.

## Placement

- Domain model: `src/domain/<entity>.ts`.
- Fixtures: keep test data near its tests or in an explicitly named test-support module; add a production demo adapter only when a user-facing demo mode is a stated requirement.
- Repository/service: `src/data/`.
- Browser storage: `src/data/storage/`.
- Shared UI: `src/components/`.
- Application shell/navigation/session/tenant bootstrap: `src/app/`.
- Role-specific composition: `src/screens/student/` or `src/screens/coach/`.
- Repeated feature behavior: feature hook, selector, or domain function.
- Feature-specific tests: keep them near the feature when a test setup exists.

## Quality Rules

- Keep one responsibility per module and one source of truth per business concept.
- Keep external SDKs, browser APIs, and storage behind adapters.
- Prefer the smallest functional integration that satisfies the use case.
- Preserve existing public contracts unless a migration is required.
- Avoid global state libraries, routers, abstractions, and dependencies unless a concrete requirement justifies them.
- Never duplicate calculations, validation, role checks, constants, or visual tokens.
- Do not add speculative folders or generic `utils`, `helpers`, or `services` modules.

## Validation

Run from the directory containing `package.json`:

```powershell
npm run lint
npm run typecheck
npm run build
```

For behavior changes, manually verify role flows, navigation return paths, reload persistence, empty/error states, permissions, and phone/full preview modes.

For the personalized MVP, verify the full invite-to-workout path with distinct coach and student accounts. Test email mismatch, duplicate/pending invite behavior, expiry/replay, wrong tenant, draft visibility, and student-only-own-assignment cases. Do not add “capacity full” tests for personalized invitations: the product explicitly does not enforce `tenants.max_clients` in this flow. Group-class booking and per-class capacity validation are out of scope until CU-10.

For Production database changes: finish local migration and pgTAP validation first, inspect `npx supabase db push --dry-run` against the linked project, obtain explicit user approval for the listed remote changes, apply only that set, and verify migration history plus representative data/security invariants afterward. Never run the local `supabase/seed.sql` against Production.

## Required Closeout Task

Update `project-status.md` only when a work item changes the active objective, next step/blocker, verified release state, or material validation evidence. Do not rewrite it after routine edits. Keep use-case requirements in `product-context.md` and data/security contracts in `data-contracts.md`; verify PR, migration, and deployment state from GitHub, Supabase, and Vercel rather than treating copied prose as authoritative. Preserve useful dated manual evidence, and label it as manual rather than automated.
