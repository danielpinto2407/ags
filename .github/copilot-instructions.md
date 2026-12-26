# AGS Glutehouse Project Instructions

React 18 + Vite 5 + TypeScript + Tailwind CSS multi-tenant SaaS for personalized training, backed by Supabase (Auth, RLS, Edge Functions). UI copy is Spanish.

## Paso 0 obligatorio: recomendación de modelo

Antes de hacer cualquier otra cosa, al iniciar cada tarea nueva (no en cada mensaje de seguimiento de la misma tarea), empieza SIEMPRE la respuesta con una línea:

`Modelo recomendado: <modelo> — <motivo en 8 palabras>`

y luego espera mi confirmación si la tarea es compleja (nuevo feature, RLS, migraciones, refactor). Si es trivial, continúa directamente.

Criterios:
- Cambios pequeños, tipos, estilos, explicar código → Claude Haiku 5.5 / GPT-5.6 Luna
- Features, hooks, Edge Functions, refactors medianos, pruebas en navegador → Claude Sonnet 5.5
- Auditoría de RLS/migraciones, bugs difíciles, decisiones de arquitectura → Opus 5.5 / GPT-5.6 Sol
- Si el modelo actual ya es el adecuado, dilo en una línea y continúa.

Una tarea que mezcla niveles (por ejemplo un feature con migración RLS) se recomienda por su parte más exigente. Para pedir trabajo con todo el contexto necesario usa `.github/prompts/ags-implementar.prompt.md`.

## Read first

- Before changing architecture or adding a feature: `.github/skills/ags-project-architecture/SKILL.md`.
- **Mandatory before adding or adjusting any UI** (field, select, password, button, modal, card, header, navigation, state, list or visual tweak): consult the unified component catalog `.github/skills/ags-component-catalog/references/component-catalog.md` and follow `.github/skills/ags-component-catalog/SKILL.md` (reuse → extend → create last; update the catalog in the same change).
- Orientation: `references/architecture-map.md` (where things live, data flow, services, tests, known debt).
- Before planning or implementing: `references/project-status.md` (current focus, verified release state, residual risk). Older dated evidence lives in `references/project-status-history.md`.
- By topic: `product-context.md` (use cases CU-00…CU-10 and acceptance), `data-contracts.md` (schema/RLS), `roles-and-permissions.md`, `ux-ui-practice.md`, `visual-system.md`, `feature-workflow.md`, `quality-checklist.md`, `local-test-accounts.md` (persistent local users for browser/API tests).
- File-scoped rules live in `.github/instructions/` (frontend modularity, Supabase/RLS, testing closeout). They are authoritative for their globs; do not restate them here.
- Reusable prompts: `.github/prompts/` (`/ags-implementar`, `/ags-modularizar`, `/ags-validar`, `/ags-auditar`, `/ags-desplegar`, `/ags-status`).
- When a document contradicts the code, migrations or tests, the code wins: report the contradiction and fix the document in the same change.

## Architecture

- `App.tsx` only composes. Navigation, shell, session and feature hooks live in `src/app/`; domain contracts and pure logic in `src/domain/` (no React); typed repositories/services in `src/data/`; screens in `src/screens/`; shared UI in `src/components/`.
- Screens compose UI and consume hooks; they never call SDKs, `fetch` or browser storage. Do not import `mockData` from screens/components. Mocks exist only for legacy/demo/test flows and a database error never falls back to them.
- Get the Supabase client only through `requireSupabaseClient()` (`src/data/supabase/client.ts`); never re-implement the "not configured" guard. A contract test enforces it.
- Role screens load lazily: add new screens to `ScreenRenderer`/`App` with `React.lazy` inside `ScreenBoundary` (loading state plus retry path) and never import them statically there. A contract test enforces it.
- Show stored timestamps on the Bogotá calendar day with `formatTimestampDate`; never slice the UTC date out of an ISO string.
- Each persisted feature has one explicit repository source. Reuse the repository that owns the feature; split repositories by responsibility (reads, writes, history, comments) behind one public facade only when callers need compatibility.
- No global state library without a concrete cross-feature need. Offline workout behavior needs an explicit sync/conflict strategy; localStorage is not a database.
- Prefer the simplest integration that satisfies the use case. Keep one source of truth for business data, validation, constants and derived metrics.

## Size and responsibility

- One responsibility per component, hook, repository and screen. **No source file under `src/` (excluding tests) may exceed 300 lines**; `sharedUiContract.test.ts` enforces it.
- Split pattern: pure rules/validation/payload builders go to `src/domain/` with unit tests; state and mutations go to hooks in `src/app/`; presentation goes to props-driven components colocated with the screen; the parent only orchestrates.
- Keep an extraction private/colocated when used once. After extracting, delete the old code, run a usage search and update the contract test so the obsolete implementation cannot return.

## Reuse and UI

- Search existing components, hooks, domain functions, repository methods and types before creating any; for UI start with the component catalog (`ags-component-catalog`). Never create a second implementation of an existing primitive, and never copy a pattern listed in its "Duplicación conocida" section.
- Any created, renamed, extended, moved or deleted component updates the catalog in the same change; `sharedUiContract.test.ts` fails if a `.tsx` in `src/components/` or a `src/screens/` subfolder is missing from it.
- Mandatory primitives: `ModalShell` (all dialogs), `ConfirmModal` (destructive), `StatusToggle` (reversible active/archived/suspended), `FeedbackMessage` (every error/notice; pass `onRetry` for reloadable errors instead of a custom "Reintentar"), `AppButton` (text commands), `AppIconButton` (icon-only, mandatory `label`), `AppToggleButton` (tabs/segments/filters), `AppSurfaceButton` (clickable rows/cards/tiles); never a raw `<button>` (the only exceptions are `StatusToggle` and `SelectModalField`; a contract test enforces it), `EmptyState` (Lucide icon + title; never a bare dashed `<p>`), `LoadingState` (`TenantLoadingIndicator` is only the spinner), `AppInput`, `AppTextarea`, `AppSelect` (compact native sets), `SelectModalField` (listable sets), `PasswordField`.
- No `window.confirm`/`alert` or custom overlay markup. Never write a `<button>`, a button-like `<a>`, a clickable `div` or a text-like `<input>` by hand: `uiPrimitivesContract.test.ts` fails the build. When you consolidate a pattern into a primitive, add the test that stops it from coming back (see `ags-component-catalog` rule 8). Modals close via X/backdrop/Escape and inherit tenant/platform theme variables.
- Every async UI has loading, loaded/empty, success and error states.
- Lists that can grow: compact rows with in-place expandable detail, plus "Cargar más" with a "Mostrando X de Y" counter via `useIncrementalList` (client lists), `usePagedHistory` (server pages) and `LoadMoreFooter`. Never truncate a list with a silent `.limit()`; details in `ux-ui-practice.md`.
- Preserve the visual system (`Sora`, `Inter`, `brand-*` tokens, zinc/status colors, spacing, radii) and responsive phone/full behavior. Add named shared tokens instead of scattering arbitrary colors. Tenant branding goes through the typed, validated theme contract mapped to controlled CSS variables; never inject raw CSS or tenant records.
- Before material UI changes read `ux-ui-practice.md`. Treat user screenshots/layouts as acceptance criteria. Audit rendered Spanish copy and status colors as a user; never leak terms such as UTC, RLS, RPC or “solo lectura”.
- Before closing UI work search for standalone empty/loading text, duplicate cards, native dialogs, legacy toggles/feedback/modals, unused exports/imports and old names; remove them and update the tests that would let them return.

## Security and multi-tenancy

- Tenant scope, actor role, profile status and feature flags apply to every protected feature. Client-side role switching or hidden navigation is never authorization; enforce it server-side with tenant-aware RLS.
- `src/domain/authorization.ts` is the UI capability source of truth; `private.current_profile_has_capability` is the server-side one. Consult `roles-and-permissions.md` before adding roles, capabilities or role-specific mutations. Current coach role is `coach_admin`.
- RLS blocks tenant data for inactive profiles and suspended tenants; self-profile status stays readable for the blocked message, and active coaches may manage inactive profiles in their own active tenant.
- Supabase access stays behind `src/data/`. Privileged operations (Auth Admin, service-role keys, invitation provisioning) live in `supabase/functions/`; the browser never receives service-role credentials or chooses invite role/tenant.
- Invitation acceptance is one server-owned transaction (validate invitation, set password, create/update profile, accept). Never update the password in the browser first. Keep public signup disabled until secured provisioning exists; do not link a remote project without environment/RLS review.
- Production catalog data uses reviewed idempotent migrations; `supabase/seed.sql` is local-only; local Auth users are created only through development scripts.

## Product rules

- Map every task to a documented use case and preserve its actor, tenant, state and acceptance behavior. Current priority is in `project-status.md`; group-class capacity, scheduling and booking (CU-10) stay deferred.
- Invitations (CU-01B) use a coach-facing email form backed by a trusted server flow. An invitation grants app access, not a class booking; personalized invitations, acceptance and reactivation do not enforce `tenants.max_clients` and there are no class-seat limits. A member may later hold both services under one identity via server-side entitlements, never a `both` role or client role switching.
- CU-03 has `SINGLE_DAY` (one routine by calendar date) and `CYCLE` (N ordinal slots with per-exercise progression; the authored cycle is the first iteration and the coach's count is additional repeats). Cycle slots are chosen out of order, each with at most `1 + additionalCycleRepeats` attempts; a closed-incomplete run consumes the attempt but only a completed run advances progression. A published single-day routine wins on its date. Execution dates use `America/Bogota`; an execution starts when the first set is completed, resume is same-day only, and an unfinished execution closes on the next Bogotá date. Keep prescriptions, actual values, RIR/RPE and history separate. Details: `product-context.md`, `data-contracts.md`.
- CU-02: keep exercise definitions (movement, cues, equipment, media) separate from prescriptions; published assignments keep the exact exercise snapshot and overrides never mutate catalog defaults. Preserve the immutable shared catalog versus tenant-owned library boundary, copy provenance, coach authorization and archive semantics.
- Before assuming an ambiguous product, UX or role behavior (access, persistence, confirmations, externally visible actions), ask the user.
- Before uncertain technical decisions consult official documentation (React, TypeScript, Supabase/RLS, WCAG/ARIA); do not guess API or accessibility semantics.

## Workflow and validation

- Prefer small, reversible changes; do not refactor unrelated code.
- After edits run `npm run lint`, `npm run typecheck`, `npm run build` and `npm test`.
- SQL migrations, grants, RLS or DB functions: add/update pgTAP and run `npx supabase test db` against the local stack, then `npm run db:types` and commit the regenerated types. Never rewrite applied migrations.
- CU-01 auth/session/profile changes: run `scripts/smoke-cu01-local.ps1` (local Supabase only; signup must stay disabled; it cleans up its user).
- Manual browser checks: use the persistent local fixtures in `references/local-test-accounts.md` (coach A, student A, super admin, tenant B; password and URLs are listed there) via `scripts/dev-fixtures.ps1 -Action ensure|status|reset-data`. Run `reset-data` after tests that create workout data. Use `scripts/dev-test-user.ps1 -Action create|delete -Role student|coach` (throwaway `dev-<role>@example.test`) only for a one-off need and delete it afterwards. Local Supabase only; never create these accounts in Production.
- **Closeout:** after every material adjustment (implementation, migration, commit, push, deployment, validation, evidence or blocker) update `references/project-status.md` with current objective, completed work, next step, verified release state and residual risk. Skip it for pure formatting. Product requirements stay in `product-context.md`, schema/security contracts in `data-contracts.md`; GitHub, Supabase and Vercel are the authority for live state. Record dated manual evidence separately from automated checks.
- Never commit secrets, `.env*`, `node_modules`, `dist` or `docs/`.

## Deployment

- Production deploys through GitHub: commit validated source changes on `main` and push to `origin` (`https://github.com/danielpinto2407/ags.git`); Vercel deploys automatically.
- Do not use Vercel CLI/OAuth, link a project, request credentials or run `vercel --prod` unless the user explicitly asks and the GitHub integration is unavailable.
- Stage only source changes; never `docs/`, `dist/`, `.env*` or unrelated working-tree files.
- Before pushing run lint, typecheck, build and the relevant tests; never push on failure. Production Supabase migrations or function deployments require explicit approval.
