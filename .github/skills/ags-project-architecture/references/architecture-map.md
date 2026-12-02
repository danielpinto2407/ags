# AGS Architecture Map

Orientation for any agent. It lists where things live and how data flows; it does not duplicate product rules (`product-context.md`), schema/RLS contracts (`data-contracts.md`) or live state (`project-status.md`). If this map disagrees with the code, the code wins; fix the map in the same change.

## Layers (dependencies flow inward)

```text
screens/ + components/  ->  app/ (hooks, shell, session, tenant)  ->  data/ (repositories, services)  ->  Supabase
            \_______________________ domain/ (pure types, validation, calculations) ______________________/
```

- `src/domain/`: pure TypeScript, no React/SDK. Types, validators, calculations and their unit tests.
- `src/data/`: the only place that imports the Supabase client (`src/data/supabase/client.ts`). Typed repositories and focused services.
- `src/app/`: shell and navigation (`AppShell`, `ScreenRenderer`, `useAppNavigation`), session (`session/`), tenant bootstrap (`tenant/`), and feature hooks that own async state and mutations.
- `src/screens/<role>/`: composition per role (`coach`, `student`, `platform`). Subfolders hold sections owned by one screen.
- `src/components/`: shared presentation primitives used by at least two features.
- `supabase/`: `migrations/` (additive, reviewed), `tests/` (pgTAP), `functions/` (trusted Edge Functions), `seed.sql` (local only).
- `scripts/`: `dev-fixtures.ps1` (persistent local test accounts, see `local-test-accounts.md`), `dev-test-user.ps1` (one-off throwaway users), `smoke-cu01-local.ps1` (local auth smoke).

## Feature -> owner map

| Feature | Domain | Data | Hooks (`src/app`) | Screens |
|---|---|---|---|---|
| Tenant bootstrap (CU-00) | `tenant.ts` | `tenantRepository` | `tenant/TenantProvider` | `LoginScreen` |
| Auth/session (CU-01/01A) | `profile.ts`, `authorization.ts` | `authRepository`, `profileRepository`, `authErrors` | `session/AuthProvider` | `LoginScreen`, `PasswordRecoveryScreen` |
| Invitations (CU-01B) | `coachMember.ts` | `invitationRepository`, `coachMemberRepository` | `useCoachMembers`, `useInvitationAcceptance` | `InvitationAcceptanceScreen`, `CoachStudents`, `InviteMemberModal` |
| Exercise library (CU-02) | `exerciseDefinition.ts`, `exerciseEquipment.ts` (canonical equipment codes/labels, gym option mapping), `youtubeVideo.ts` | `exerciseLibraryRepository` | `useExerciseLibrary` | `CoachExerciseLibrary` + `exercise-library/` |
| Programming (CU-03) | `routineAssignment.ts`, `trainingCycle.ts`, `routineProgramDraft.ts` | `routineAssignmentRepository` (facade) -> `routineAssignmentReadService`, `routineAssignmentWriteService` | `useCoachRoutineAssignments`, `useRoutineProgramDraft`, `useRoutineExerciseComposer` | `CoachProgramRoutine` + `routine/` |
| Student training (CU-04) | `workoutExecution.ts`, `localDate.ts` | `workoutExecutionReadService`, `workoutPerformanceWriteService`, `workoutExecutionRows` | `useStudentRoutineAssignment` | `StudentHome`, `StudentRoutines`, `StudentTrainingScreen` + `training/`, `StudentProgress` |
| Coach review + comments (CU-04C) | `workoutExecution.ts` | `workoutHistoryService`, `workoutExecutionReviewService`, `workoutCommentService` | `useCoachStudentWorkoutHistory`, `useStudentProgress` | `CoachStudentWorkoutHistory` + `workout-history/`, `StudentDetail` |
| Platform admin (CU-07) | `platform.ts`, `tenant.ts` | `platformTenantRepository`, `platformCoachRepository`, `platformAuditRepository`, `platformEquipmentRepository` (one per responsibility, no facade) | `platform/usePlatform*` | `PlatformAdmin` + `sections/` |
| Profiles/branding | `profile.ts`, `tenant.ts`, `coachBranding.ts` | `profileRepository` | `tenant/`, `useStudentProfile`, `useCoachWhatsappSettings`, `useCoachGymBranding` | `CoachProfile` + `profile/`, `StudentProfile` |

## Conventions

- Supabase access: use `requireSupabaseClient()` from `src/data/supabase/client.ts` (optional custom message); never re-implement the "not configured" guard (enforced by `sharedUiContract.test.ts`). `routineAssignmentData.ts` re-exports it as `requireRoutineClient` for the routine services.
- Repository facades keep a stable public API; implementation lives in services named by responsibility (`*ReadService`, `*WriteService`, `*HistoryService`, `*ReviewService`). Shared client access in the routine services goes through `routineAssignmentData.ts`.
- Role screens load lazily: `ScreenRenderer` and `App` use `React.lazy` inside `src/components/ScreenBoundary.tsx` (shared "Cargando…" state plus a retry path if a chunk fails to download; enforced by `sharedUiContract.test.ts`). Do not import role screens statically there; the initial bundle dropped from ~531 kB to ~320 kB. A failed chunk stays failed until a reload, which is what the retry button does.
- Mutations and loading/error state live in hooks or repositories, never in presentational components.
- Growing lists use the shared pagination pattern: client-side `src/app/useIncrementalList.ts` (page of 20, resets when its key changes), server-side `src/app/usePagedHistory.ts` (offset pages, `HistoryPage<T>` from `workoutExecution.ts`, one extra row to detect `hasMore`; stale pages are discarded when the source changes) and the `LoadMoreFooter` component. Do not add a hard `.limit()` that silently truncates a list (guarded by `sharedUiContract.test.ts`). Lists still unpaginated by design: platform tenants/coaches/invitations/equipment (few rows) and platform audit (server cap of 100 with filters); add "Cargar más" when they grow.
- Pure rules that a screen needs (validation, payload building, derived progress) go to `domain/` with a unit test, as in `routineProgramDraft.ts` and `resolveExecutionProgress`.
- Server errors are mapped to Spanish user messages inside the owning service (`assignmentError`, `executionError`); screens show `error.message` through `FeedbackMessage`.
- Dates: the product calendar is `America/Bogota`; use `src/domain/localDate.ts`. Never label dates as UTC in the UI.
- Exercise catalog and equipment: the shared catalog is changed only by migrations that upsert by `catalog_key` (see `data-contracts.md`). Equipment is stored as canonical codes from `public.equipment_catalog`; when adding a code, update migration SQL, `src/domain/exerciseEquipment.ts` and the backfill for existing gyms together (`exerciseCatalogMigration.test.ts` and `exercise_catalog_content.test.sql` fail otherwise). Show equipment with `formatEquipmentLabel(value, gymLabels)` so a gym's renamed option wins over the default label.
- Static contract tests in `src/domain/sharedUiContract.test.ts` guard architecture rules (primitives, size limit, service split). Update them when a responsibility intentionally moves.

## Where to put new code

| You are adding | Put it in |
|---|---|
| Entity type, validator, calculation | `src/domain/<entity>.ts` + `<entity>.test.ts` |
| Supabase read/write | A service/repository in `src/data/` (one owner per feature) |
| Async state, mutation orchestration | `src/app/use<Feature>.ts` (or `src/app/<area>/`) |
| Screen section owned by one screen | `src/screens/<role>/<screen>/` |
| Visual primitive reused by 2+ features | `src/components/` (check the mandatory primitives first) |
| Privileged operation (Auth Admin, service role) | `supabase/functions/<name>/index.ts` + `config.toml` entry |
| Schema/RLS/RPC change | New numbered file in `supabase/migrations/` + pgTAP in `supabase/tests/` |

Do not add generic `utils/`, `helpers/` or `services/` folders.

## Tests

- Vitest (`npm test`): domain, data mappers and static contracts under `src/**/*.test.ts`.
- pgTAP (`npx supabase test db`): RLS allow/deny, tenant isolation, RPC behavior under `supabase/tests/`.
- Browser checks are manual, using the persistent local fixture accounts in `local-test-accounts.md`; there is no automated component or end-to-end suite yet.

## Known debt (tracked in `project-status.md`)

Keep this list short; remove items when fixed.

- Several domain exports are public only for tests or internal use (for example the `isTenant*` guards and `calculateSetProgress`/`calculateRoutineProgress`); they stay exported while tests import them. Unexport an internal helper when nothing else needs it.
- No automated component or end-to-end tests exist; a Playwright smoke suite against the fixture accounts would replace the manual browser checks.
