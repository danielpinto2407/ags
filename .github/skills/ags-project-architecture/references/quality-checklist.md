# AGS Quality Checklist

Use the sections that match the change; skip the rest. Each item is a question to answer with evidence, not a ritual. Product rules live in `product-context.md`, schema/RLS in `data-contracts.md`, UX in `ux-ui-practice.md`.

## 1. Scope and architecture

- Does the change map to a documented use case, with actor, tenant, role, profile status and feature-flag scope explicit?
- Was an existing component, hook, domain function, repository method or type searched for and reused before adding a new one (`architecture-map.md`)?
- Does each module have one responsibility, with dependencies flowing screens -> hooks -> data -> Supabase and domain free of React/SDK?
- Is every non-test file under `src/` at most 300 lines (enforced by `sharedUiContract.test.ts`)?
- Is a new role screen loaded with `React.lazy` inside `ScreenBoundary`, and is the Supabase client obtained only through `requireSupabaseClient()`? Are stored timestamps shown with `formatTimestampDate` (Bogotá day)?
- After an extraction or migration: is every new export/import referenced, and were old components, exports, imports, legacy branches and marker methods deleted and proven absent by search?
- Did repository facades keep their public API while implementation stays in focused services? Do screens consume hooks instead of repositories where a hook exists?
- Are platform features composed from reusable slices (tenant selector, resource list, form shell, status badge, confirmation, feedback) only where repetition is real?

## 2. Data and state

- Are domain contracts typed and external/persisted payloads validated?
- Is data access behind a repository/service, and is each persisted feature on exactly one source with no silent fallback to mocks?
- Are drafts, published data, offline events, failures and synchronized records distinct? Is offline behavior claimed only with an explicit sync/conflict strategy?
- Are writes scoped to the right tenant, student, date and entity, with tenant/role derived server-side and never trusted from the browser?
- **Programming (CU-03):** is `SINGLE_DAY` tied to its date and `CYCLE` made of N ordinal slots (never calendar dates)? Do slots allow `1 + additionalCycleRepeats` attempts, with closed-incomplete consuming an attempt but only completed runs advancing progression? Does a published single-day routine win on its date? Do published assignments keep their exact exercise snapshot while prescription overrides never mutate catalog defaults?
- **Execution (CU-04):** are prescription, actual reps/load, RIR/RPE, set completion and history separate? Is actual performance recorded per series, with progress derived from completed sets (legacy executions without series fall back to completed exercises) and never stored as a mutable percentage? Does an execution start only when the first set is completed, with one start per student per `America/Bogota` day, same-day resume only, and end-of-day closure?
- **Coach review (CU-04C):** can only the active coach who owns both the student and the published assignment read its executions and comments? Are same-tenant non-owners, other tenants, inactive profiles and suspended tenants denied, and are workout values read-only for the coach? Is the student told the coach can review?
- **Equipment/platform (CU-07):** do platform writes require an active `super_admin` with null `tenant_id`? Are tenant IDs, subdomains, names and positions validated? Are archived options excluded from new selection but kept in existing snapshots? Is audit metadata append-oriented and free of secrets, passwords and raw CSS?
- Does `max_clients` remain non-operational for personalized invitations, acceptance and reactivation?

## 3. Security and integration

- Is authorization enforced by RLS/RPC/Edge Functions, not by hidden navigation or client-side role switching?
- Do pgTAP tests cover allow/deny per actor, cross-tenant isolation, inactive profiles, suspended tenants, state transitions and idempotency for the changed surface?
- Do invitation tests cover unauthorized coaches, wrong tenant, email mismatch, duplicate/pending, expired and replayed invitations? Does acceptance happen in the trusted function before any password change?
- Are only public configuration values exposed to Vite, and service-role keys and secrets kept out of the browser and Git?
- Do production Auth emails use a platform-controlled sender, with tenant branding passed as validated content only?
- Is the integration the simplest one that preserves a replacement path?

## 4. UI and visuals

- Is the user, goal and current flow understood, and the interaction pattern chosen for the task rather than implementation convenience?
- Was the component catalog (`.github/skills/ags-component-catalog/references/component-catalog.md`) consulted, was an existing entry reused or extended before creating one, and was the catalog updated for any created, renamed, extended, moved or deleted component?
- Are shared primitives used (`ModalShell`, `ConfirmModal`, `StatusToggle`, `FeedbackMessage`, `AppButton`, `AppIconButton`, `AppToggleButton`, `AppSurfaceButton`, `EmptyState`, `LoadingState`, `AppInput`, `AppTextarea`, `AppSelect`, `PasswordField`, `SelectModalField`), with no inline duplicates or native dialogs?
- Are loading, empty, success, error and permission-denied states all represented, with empty copy that reflects the actual data?
- Is all visible copy Spanish, task-oriented and free of backend terms (UTC, RLS, RPC, “solo lectura”)? Do action labels describe their real effect, and is every visible control working or explicitly disabled?
- Do status cues use text/icons in addition to color, across the active tenant palette (at least two palettes for primary-action changes)?
- Are tenant themes typed, validated, mapped to controlled CSS variables and given neutral fallbacks, with tokens centralized rather than scattered?
- If a screenshot or layout was supplied, does the rendered screen match its order, grouping and mobile hierarchy?
- Was the task exercised in a browser at phone and desktop widths, with keyboard/focus and accessible names checked, without Production writes?
- Is the platform shell neutral rather than tenant-branded, with tenant context explicit before tenant-scoped edits?

## 5. Verification and closeout

- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` pass.
- `npx supabase test db` passes for migrations, grants and RLS; `scripts/smoke-cu01-local.ps1` passes for auth/session/profile changes and cleans up.
- The changed behavior was observed (browser or API with the persistent local fixtures from `local-test-accounts.md`; fixture data created by the test was removed with `reset-data`). Nothing is claimed about Production, email or deployment that was not directly observed.
- No unrelated files, `docs/`, secrets or generated artifacts changed.
- `project-status.md` was updated for any material change (objective, completed work, next step, verified state, residual risk), and any document that contradicted the code was fixed.
- The final report lists changed files, validation evidence, residual risk and the next concrete step.
