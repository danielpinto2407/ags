# AGS Data and State Contracts

## Boundaries

- `src/domain/`: business contracts, pure validation, and pure calculations. No React or browser APIs.
- `src/data/`: fixtures, repositories, services, and storage adapters.
- `src/screens/`: route-level composition.
- `src/components/`: reusable presentation and interaction.
- `src/app/`: composition, shell, navigation, session, and tenant bootstrap.

Screens and components must not import fixtures directly or call Supabase, `fetch`, or browser storage directly.

For CU-00, use `src/domain/tenant.ts` for typed payloads and validators, `src/data/tenantRepository.ts` for the public RPC, and `src/app/tenant/` for subdomain parsing/bootstrap state. Before login, the browser may call only `resolve_tenant_by_subdomain`; never query all tenant rows or expose private tenant fields.

## CU-07 Platform and Super-Admin Contracts

- `super_admin` is platform-scoped: `tenant_id` must be null and platform reads/writes require an active `super_admin` profile.
- No coach, student or inactive profile may access platform repositories or infer another tenant's configuration.
- Platform mutations must derive or verify tenant ownership in trusted server code/RLS/RPC. The browser must never provide a role or tenant assignment as a trusted identity claim.
- Tenant administration entities include stable tenant ID, name, subdomain, status, description, theme, features and audit timestamps. Subdomain uniqueness and format remain database constraints.
- `max_clients` remains a retained/non-operational setting until a separate product decision defines gym-wide capacity behavior. It must not be enforced by personalized invitations or routines.
- Tenant theme fields use validated controlled values and neutral fallbacks. Platform writes must preserve unrelated theme keys and not inject arbitrary CSS.
- Feature/capability flags are persisted tenant state and evaluated server-side as well as UI-side. They do not override profile authorization, tenant status or active membership. The simplest implemented model should keep fixed base roles and store a validated capability package or explicit overrides per tenant.
- Tenant capability changes are super-admin-only, tenant-scoped, audited and non-destructive. Changing a capability must remove it from navigation/UI and deny the corresponding RPC/RLS read or mutation; it must not rewrite historical records or inferred achievements.
- Tenant equipment options are per-tenant reference rows: stable ID, display name, position, active/archive state, timestamps and an optional `equipment_code`. The global catalog is not a machine inventory and does not model brand, model, serial, composition or maintenance.
- `public.equipment_catalog` (migration 069) owns the 24 canonical equipment codes (`DUMBBELLS` … `REVERSE_HYPER`, `OTHER`) with their default Spanish names; `src/domain/exerciseEquipment.ts` mirrors codes, labels and order (guarded by `exerciseCatalogMigration.test.ts`). Every gym has one option per code (backfilled by 069, seeded for new gyms by `private.seed_default_tenant_equipment_options`). The code is immutable for clients (column grants allow only `name`, `position`, `archived_at`), so a gym can rename "Barra" without breaking catalog exercises. Options without a code are gym-specific custom equipment and are stored in exercises by name.
- Exercise equipment values are canonical codes; custom gym equipment uses the option name. Historical exercise snapshots keep their stored values; renaming or archiving an option cannot rewrite prior routines or executions. `exercise_catalog.equipment` is validated against `equipment_catalog` by trigger.
- Super-admin writes use `tenant_equipment_options` RLS and should be implemented through typed repository methods or RPCs with clear validation. Future platform entities use the same repository/policy pattern rather than ad hoc direct tables.
- Audit records are append-oriented: actor profile, tenant when applicable, action, target, timestamp and safe metadata. Secrets, raw CSS, passwords and tokens are not audit payload fields.
- pgTAP must cover super-admin allow/deny, coach/member denial, cross-tenant reads/writes, suspended tenant behavior, duplicate names, position ordering, archive/restore and audit actor/tenant scope.

## Repository Rules

- Keep Supabase CLI configuration at the project root and version SQL migrations under `supabase/migrations/`; do not store deployable SQL under `src/`.
- Keep database migrations reproducible and reviewed; never apply an untested schema migration directly to production.
- Add pgTAP tests under `supabase/tests/` for database grants, RLS allow/deny behavior, and security-sensitive RPCs; run `npx supabase test db` against the local stack before considering SQL changes complete.
- Authenticated data policies must require an `ACTIVE` profile and `ACTIVE` tenant. The user may read their own profile status to render a blocked message; an active coach may inspect inactive profiles in their own active tenant for membership administration.
- A coach invitation must be initiated through a tenant-scoped UI but executed by a trusted server-side operation. That operation validates the active coach/tenant, email identity, expiry, and one-time acceptance, sends the invitation email, and assigns `user_personalized` plus `tenant_id`; never expose the Supabase service-role key or accept role/tenant assignments from the browser. Personalized invitation, acceptance, and reactivation do not enforce `tenants.max_clients` or reserve seats.
- Treat invitations as gym membership onboarding, never class bookings. Link expiry controls account setup only; an accepted member remains active until the coach-admin inactivates the profile. `tenants.max_clients` is a retained setting, not an active personalized-member limit. Any future gym-wide member cap or CU-10 per-class capacity requires a separate product decision.
- Keep repository contracts independent from Supabase.
- Return copies from reads and use immutable writes.
- Validate every persisted or external payload before use.
- Add versioning/migration when a serialized shape changes.
- Expose loading and error results through feature hooks when reads become asynchronous.
- Keep integration details inside a small adapter or service.

## Profile Media

Migration 028 adds the public `profile-media` Storage bucket for images intentionally displayed in authenticated gym interfaces. Allow only JPEG, PNG, and WebP files up to 5 MB. Student photos use `avatars/{auth.uid()}/{uuid}.{jpg|png|webp}` and persist only the object path in `profiles.avatar_path`; the student-only `set_own_profile_avatar()` RPC verifies the uploaded object and derives the owner from `auth.uid()`. Coach logos use `logos/{tenant_id}/{uuid}.{jpg|png|webp}` and update only the active coach's tenant `theme.logoUrl` through `set_own_tenant_logo()`. Storage insert/delete RLS enforces those path and role boundaries. The coach-scoped roster RPC may return invited students' public avatar paths; never broaden profile-row RLS for this feature. UI must show a person/gym icon when no image exists or an image URL fails. Consult `project-status.md` for current migration and deployment verification.

Migration 029 adds `has_active_programming` to the coach-scoped roster RPC and is applied in Production. It is true when the student has a published single-day routine scheduled today or later in the `America/Bogota` calendar, or a published cycle with at least one slot that has remaining attempts. Merged PR #22's roster cards and student detail consume this value instead of hardcoded programming-status copy. Past single-day assignments and exhausted cycles do not count as active.

## Routine Model

### CU-03 Training Cycles And Progression

Historical date-bound assignments were migrated in place to `SINGLE_DAY` while preserving exercise snapshots (backfill checkpoint: four assignments, four generated slots, twelve items, no orphan items; historical evidence, not a live row count). Demo fixtures must not be presented as real member data; the app shows published routines or a truthful empty/awaiting-programming state.

Illustrative contract (the implemented types are in `src/domain/trainingCycle.ts`, `routineAssignment.ts` and `workoutExecution.ts`; when they differ, the code wins):

```ts
interface ProgramBase {
	id: string;
	tenantId: string;
	studentId: string;
	coachId: string;
	title: string;
	status: 'DRAFT' | 'PUBLISHED';
}

interface SingleDayProgram extends ProgramBase {
	mode: 'SINGLE_DAY';
	scheduledDate: string;
	routine: RoutinePlan;
}
interface TrainingCycle extends ProgramBase {
	mode: 'CYCLE';
	additionalCycleRepeats: number;
	cycleDays: CycleDay[];
}

type PersonalizedProgram = SingleDayProgram | TrainingCycle;

interface CycleDay {
	id: string;
	cycleId: string;
	position: number;
	routine: CycleRoutine;
}

interface RoutinePlan {
	id: string;
	version: number;
	items: Array<{
		id: string;
		exerciseSnapshot: Exercise;
		prescribedSets: number;
		prescribedRepetitions: number;
		prescribedLoad: number | null;
		coachInstructions: string | null;
	}>;
}

interface CycleRoutine extends RoutinePlan {
	items: Array<RoutinePlan['items'][number] & {
		progression: {
			repetitionsIncrement: number;
			loadIncrement: number;
			loadUnit: 'lbs' | 'kg';
		};
	}>;
}

interface RoutineExecution {
	id: string;
	programId: string;
	programMode: 'SINGLE_DAY' | 'CYCLE';
	cycleIteration: number | null;
	cycleDayId: string | null;
	routineId: string;
	studentId: string;
	startedOn: string;
	startedAt: string;
	completedAt: string | null;
	closedAt: string | null;
	status: 'IN_PROGRESS' | 'COMPLETED' | 'CLOSED_INCOMPLETE';
}

interface ExerciseCompletionCheck {
	routineExecutionId: string;
	cycleRoutineItemId: string;
	completedAt: string;
}
```

- In `SINGLE_DAY` mode, the coach selects one calendar date and programs one routine. In `CYCLE` mode, the coach chooses positive integer N and defines one routine for each ordered cycle-day slot 1..N. These slots do not correspond to weekdays or fixed calendar dates. If a published `SINGLE_DAY` program exists for the student on a calendar date, it takes precedence for that date: display its routine and do not offer or allow starting a `CYCLE` routine that day.
- The coach sets a nonnegative whole-number `additionalCycleRepeats`; 0 means one attempt per slot, and total attempts per slot equal `1 + additionalCycleRepeats`. Cycle iterations are global and sequential: the next iteration opens only after every one of the N slots has a terminal execution (`COMPLETED` or `CLOSED_INCOMPLETE`) in the current iteration. Students may choose slots in any order within an iteration. A closed-incomplete execution consumes that slot's attempt and counts as its result for closing the iteration, but does not advance its progression; only `COMPLETED` executions advance the count used to compound that slot's per-exercise integer rep/load increments. A slot at its attempt limit remains unavailable in later iterations. Preserve the explicit `lbs` or `kg` unit and never convert implicitly. An incomplete slot therefore keeps the same target in its next available attempt.
- During cycle mode, the student calendar groups actual execution dates and history but does not select a cycle-day slot. A student may start at most one routine per actual calendar date across both modes. Opening the training screen or editing a draft does not create an execution or consume the daily allowance; saving an exercise with at least one completed set and valid actual values creates the execution. Resume is allowed only on the start date. At day end, an incomplete execution closes as `CLOSED_INCOMPLETE`; actual records and progress freeze and remain viewable, but the student cannot resume or edit them. The closed execution does not consume the next date's allowance. A different same-day start is rejected with a user-facing Spanish message.
- Routine progress is derived: `100 * completed sets / prescribed sets` when per-series records exist, otherwise (legacy executions) `100 * completed exercises / prescribed exercises`. Completed executions remain viewable with no Play action. Never store a mutable percentage that can disagree with the records.
- Generated prescriptions are deterministic and versioned. Editing a published plan must not rewrite prior iterations, executions, or snapshots. The single-day and cycle modes share the unified data/domain/repository model; the deployed date-bound schema is migrated and retired as a user workflow after backfill validation.

Repetition and load prescriptions, increments, and actual logged values are whole numbers; do not round them. In cycle mode, length is N ordinal slots and each slot has at most `1 + additionalCycleRepeats` attempts across sequential global iterations. Per-slot progression advances only on a completed execution, not on an incomplete attempt.

For `CYCLE` items, base repetitions/load and progression increments are the source of truth; do not collect duplicate target reps/load fields. Coach notes are stored in `coach_instructions` (up to 2000 characters), distinct from exercise-definition instructions and rest time. Migration 026 backfills historical `work_duration` text into `coach_instructions` while retaining the legacy column during rollout. Student profile coach identity is resolved only through the no-argument authenticated RPC `get_own_coach_name()`, which derives the student from `auth.uid()`; do not broaden profile-row RLS or accept caller-supplied profile IDs.

### CU-04 Actual Workout Records

Keep the published prescription separate from what the student performed. Actual performance must reference the student's published plan/routine version, cycle slot when applicable, execution, and routine exercise item; actual values never overwrite prescribed values or the immutable exercise snapshot.

```ts
interface ActualSetPerformance {
	setNumber: number;            // 1..prescribedSets, no duplicates
	completed: boolean;
	actualRepetitions: number | null;
	actualLoad: number | null;
	loadUnit: 'lbs' | 'kg' | null;
	rir: number | null;           // integer 1-10
	rpePercent: number | null;    // 0-100
}

interface ExercisePerformance {
	routineItemId: string;
	sets: ActualSetPerformance[]; // exactly one entry per prescribed set
	legacyRecord: LegacyExercisePerformance | null; // pre-per-series executions only
}
```

- The student records actual repetitions, load, RIR and RPE for each prescribed set (migration 035, RPC `save_routine_exercise_performance_v2(p_assignment_id, p_cycle_day_position, p_routine_item_id, p_execution_id, p_sets)`; the set count must equal the item's `prescribed_sets`). The coach's prescription stays the visible target and actual values never overwrite it. A completed set needs integer repetitions, effort (RIR and RPE) and, for weighted exercises, a load with unit; bodyweight sets may leave load empty. RIR is an integer in 1-10 and RPE a number in 0-100%. Validate in the UI/domain (`validateActualExercisePerformance`) and enforce at persistence; reject invalid values rather than clamping. A completed set cannot be unchecked once the execution is closed.
- Do not infer a conversion between RIR and RPE or add scale semantics beyond the agreed ranges.
- Workout session, per-set performance, timestamps and ownership are persisted under tenant/student/assignment. Only the assigned active student writes their own performance. The coach reads a session only when active in the same active tenant, owning the student relationship and being the `coach_id` of the published assignment (migration 033); another coach in the same tenant gains nothing from tenant membership. Coach reads are read-only and exclude drafts. The active student reads only their own executions and records.
- An execution row is created only when the first set is completed with valid actual values; opening the routine or saving an unchecked draft does not consume the daily allowance. A routine resumes only on its start date. Execution dates and day-end closure use `America/Bogota` (migrations 059–062). On a later Bogotá date the prior in-progress execution closes as `CLOSED_INCOMPLETE`; its records stay frozen and readable.
- History: migration 027 introduced one record per exercise (`routine_execution_exercises`); migration 035 superseded it with per-series rows in `routine_execution_sets`. Legacy per-exercise rows remain readable as `legacyRecord`; new writes go to the per-series table. Offline synchronization remains out of scope until retry, idempotency and conflict semantics are specified.

### CU-04C Coach Review Of Student Workout Progress (Implemented)

Implemented (migration 033 assignment-scoped coach read, migrations 040–041 comments; UI: `CoachStudentWorkoutHistory` and `workout-history/`). The coach who owns a published routine reviews the assigned student's recorded execution without changing it, from the coach's student detail: a dated workout list and, per workout, the status, derived completion percentage and an exercise-by-exercise comparison of the prescription with actual repetitions, load and unit, RIR, RPE and completion. The exact assignment/slot/iteration snapshot is preserved. Closed-incomplete records are shown as incomplete, never as zero performance or as a completed slot.

Use `routine_executions`, `routine_execution_sets` and (legacy) `routine_execution_exercises` as the single source of truth. Progress is derived (`resolveExecutionProgress`: completed sets over prescribed sets when series records exist, otherwise completed exercises over prescribed exercises); never persist a second progress field or a coach-editable copy. Show only fields that exist and a truthful empty state when no workout exists. Do not infer trends, personal records or biometrics from incomplete history.

Read access requires an authenticated, active `coach_admin` in an active tenant who owns the student relationship and matches the `coach_id` of the assignment that produced the execution. Other coaches in the same tenant, coaches from other tenants, inactive profiles and suspended tenants are denied; the student keeps read access only to their own records. Coaches cannot create, update, close or delete workout records. Reassignment/coach-transfer behavior must be defined before broadening access.

Comments (`routine_execution_comments`): a bidirectional plain-text thread attached to the exact execution. Only the assigned active coach and the owning student in the same active tenant may list/create; `author_name` is snapshotted server-side (migration 041); content is validated (non-empty, at most 2000 characters); other authors' comments are immutable. The student logging flow discloses that the assigned coach can review the records.

Acceptance coverage: the coach sees only their assigned student's sessions; same-tenant non-owner and cross-tenant coaches see none; reads survive reload; the read-only UI exposes no mutation controls; empty, in-progress, completed and closed-incomplete states are distinguishable; percentages match the domain calculation. This is workout review (CU-04C), not the biometric workflow (CU-04B).

### CU-04B Coach Biometrics And Student Progress (Planned Extension)

The coach records dated body measurements for a student; the student can inspect their own measurement history and progress from their profile. This is separate from workout logs and from profile identity fields.

Planning contract: the biometric registration form is pending definition. A measurement record needs tenant, student, recording coach, measurement date/time, metric identifier, numeric value, and unit, with audit timestamps. The exact metric catalogue and form fields are not yet defined; do not invent required measurements or seed placeholder values. Decide whether one visit is represented by a measurement-session header plus multiple metric rows, or another versioned shape, after the client confirms the form.

RLS must allow only an active owning coach to create/correct records for their student in the same active tenant, and allow the active student to read only their own measurements. Student writes are not part of this requirement. Profile progress should combine persisted workout history and coach-entered biometrics with clear labels/source dates; never display demo metrics as real records. Confirm the metrics, units, correction/audit policy, visibility, and chart/table expectations before migration design.

## Exercise Library Model (CU-02)

Treat the shared catalog and gym library as separate sources with separate permissions:

- `exercise_catalog`: curated cross-tenant reference records owned by migrations (070 loads the reviewed 115-exercise list; `supabase/seed.sql` no longer seeds catalog rows). Active authenticated users may read records needed for the library and their assigned-workout experience. Client roles receive no insert/update/delete grants. `catalog_key` is the stable identity across environments; keys that existed before 070 keep their original id and new keys use `md5('ags-exercise-catalog:' || catalog_key)::uuid`, so local and Production ids match. To change the catalog, write a new migration that upserts by `catalog_key`, deletes removed rows only when unreferenced (archive them when a routine uses them) and deletes or detaches gym copies of removed rows.
- `tenant_exercises`: gym-owned records. Every row has a non-null `tenant_id`; only an active authorized coach in that active tenant may create, read, update, archive, or restore its records. Members do not receive library management access.
- A copy from catalog to gym inserts a new `tenant_exercises` record, copies the source definition as it exists at copy time, and stores `source_catalog_exercise_id` for provenance. It is an independent snapshot, not a live relation. Never update the catalog as a side effect of editing a copy.

Prefer distinct tables over a nullable-tenant single table so immutable global rows cannot accidentally inherit tenant write policies. Add foreign keys, `created_by`/`updated_by` where they can be validated against the current actor, timestamps, `archived_at`, checks for non-empty names/valid difficulty/media, and indexes for tenant plus common filters/search. Avoid arbitrary uniqueness constraints such as globally unique names unless product behavior explicitly requires them. Define delete as archive by default; prevent archived rows from appearing in new routine selection while preserving references and immutable assignment snapshots.

The reusable exercise definition should be independent from workout prescription. Proposed typed shape:

```ts
interface ExerciseDefinition {
	id: string;
	name: string;
	focus: 'GLUTES' | 'LOWER_BODY' | 'UPPER_BODY' | 'CORE' | 'FULL_BODY';
	primaryMuscles: string[];
	secondaryMuscles: string[];
	equipment: string[]; // canonical codes from equipment_catalog, or a gym custom option name
	movementPattern: string; // includes specific isolation patterns (KNEE_EXTENSION, ELBOW_FLEXION, …)
	difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
	instructions: string;
	tips: string;
	videoUrl?: string;
}
```

Treat this as a planning contract, not a demand to persist those literal enum values without review. Keep Spanish labels in the UI and stable normalized keys in storage. Prefer controlled equipment/focus options with an explicit extensibility strategy; do not make emojis the taxonomy. CU-03 prescription items own sets, reps, target load, work duration, and rest. Legacy demo screens that still consume the combined `Exercise` type need an explicit mapper; never persist prescription defaults as global catalog facts.

Repository operations should expose explicit source/ownership, for example list shared records, list current-tenant records, create tenant exercise, copy shared exercise, update tenant exercise, and archive tenant exercise. The browser must not provide a trusted tenant or actor identity; derive both from the authenticated profile/JWT in RLS or trusted server-side code. Do not silently merge fixtures with Supabase results. Preserve loading, empty, permission-denied, validation, and network error states.

RLS/pgTAP coverage must prove: active signed-in users can read the shared catalog; clients cannot mutate shared rows; coach CRUD is limited to the caller's active tenant; one gym cannot read/update/archive another gym's exercises; members cannot perform coach writes; inactive profiles and suspended tenants cannot use tenant-owned library data; copying preserves content/provenance but isolates subsequent updates; archived records remain unavailable for new assignment selection. Add safe deterministic catalog seeds without fake Auth users or personal data.

CU-02 uses `exercise_catalog` and `tenant_exercises` with RLS and a curated shared catalog. The typed repository supports listing, search/filter, create/copy/edit/archive/restore. `supabase/seed.sql` is local-development setup (including development tenants); never execute it against Production. Current release evidence belongs in `project-status.md` and the live hosting/database systems.

For each persisted feature, choose one explicit source and keep SDK access behind a typed repository. A database/network/permission error must remain an error and must never fall back to fixtures. Keep mocks isolated for legacy demo screens and unit tests; do not require a duplicate mock adapter for a feature already committed to Supabase-only behavior.

Move data by vertical slice: add schema/constraints, grants/RLS and pgTAP allow/deny tests; add safe stable-ID catalog records through reviewed migrations; implement the Supabase repository; then verify the UI locally. Production catalog seeding is migration-backed and idempotent. `supabase/seed.sql` is local-only and also creates development tenants; never run it against Production. Do not put fake Auth users in SQL seeds: provision local coach/student identities through development-only scripts, then create user-owned assignments against those Auth IDs.

The legacy global `RoutineMap`/day-keyed array and its localStorage repository were removed and must not be reintroduced as a parallel data path. Use explicit `PersonalizedProgram` records with a discriminated `SINGLE_DAY` or `CYCLE` mode. Reusable templates remain optional; cycle routines are versioned and student executions reference the exact published routine version. Editing a template or plan must not silently rewrite published prescriptions or historical executions. Keep any future test fixtures isolated from feature repositories.

The legacy date-bound assignment rows were the source for migration into the unified model; they are migration history, not a parallel target workflow. The unified model has two modes: `SINGLE_DAY` schedules one routine for a coach-selected date, while `CYCLE` contains N ordered cycle-day slots with one routine per slot. Cycle-day slots are ordinal program positions, never weekdays or actual calendar dates. The student calendar records actual executions/history; it does not choose the cycle slot. Every plan, cycle-day slot, routine version, execution, and exercise check must be tenant-owned and linked to the intended student. Students read only their own published plans/routines/executions; drafts remain coach-only. The old global `RoutineMap`/localStorage workflow was removed and must not be reintroduced as a parallel source.

The unified CU-03 model persists both dated assignments and cycle plans in `routine_assignments`, with ordered ordinal slots and versioned exercise snapshots in related day/item records. Legacy date assignments were mapped to `SINGLE_DAY`; do not treat the old global date-keyed UI as a second workflow. Prescribed sets, reps, target load, work duration, and rest remain separate from exercise definitions and actual performance.

Planned `CYCLE` contract: store plan owner/scope, N ordered `CycleDay` slots, one versioned routine per slot, per-exercise progression, a nonnegative integer count of additional cycle repetitions, and plan version/status. The authored cycle is iteration one; total generated iterations equal `1 + additionalCycleRepeats`. Each cycle-day routine item stores integer rep/load increments and unit `lbs` or `kg`; on the same slot in the next iteration, add increments to the previous iteration's target. In `SINGLE_DAY` mode, store the selected scheduled date and one routine without cycle slots. Keep both modes under one typed plan model and repository; do not maintain the current date-bound schema as a second application workflow.

A student-started cycle execution records the selected `CycleDay`/routine version, student, actual start date, slot attempt, exercise records, and completion/closed-incomplete state. The calendar date is execution history, not the cycle slot. A student may start at most one routine per actual calendar date; resume is allowed only on that start date. Incomplete progress closes at day end and can be reviewed but not resumed or edited; it counts as that slot's terminal result in the current global iteration but does not advance progression. The next cycle iteration opens only when every cycle-day slot has a terminal result in the current iteration. Progression advances independently for each slot on completed executions only. Derive progress from distinct completed exercises divided by the routine's exercise count, each equally weighted. Progress is derived, never independently mutable.

The database generates `exercise_snapshot` from the selected active catalog or same-tenant exercise on item insert; client-supplied snapshot content is ignored, and source/snapshot fields are immutable afterward. `save_training_program_draft` atomically creates or replaces the days and items of a coach-owned draft (single-day or cycle), deriving actor/tenant from the authenticated profile. `publish_training_program` atomically requires a draft whose every day has exercises, an active owned student, and an active coach/tenant. The date-bound RPCs `save_routine_assignment_draft`, `publish_routine_assignment` and the UTC-dated `save_routine_exercise_performance` were dropped in migration 071 (pgTAP `hasnt_function` and a Vitest contract keep them out). The current implementation allows changes only before publication; the planned limited post-publication edit contract is below. Published training remains published and is not unpublished by editing.

Planned post-publication editing contract (not implemented in the current release):

- A `SINGLE_DAY` assignment may be edited only while no `routine_executions` row exists for it.
- In a `CYCLE`, a day/slot may be edited only while no execution row exists for that slot. Any execution status, including `IN_PROGRESS` and `CLOSED_INCOMPLETE`, freezes that slot and its prescription. An untouched slot remains independently editable.
- Once any slot in a cycle has an execution, cycle-wide `cycle_day_count` and `additional_cycle_repeats` are immutable. Do not insert, remove, reorder, or renumber slots after the cycle starts.
- Updates affect only unstarted training and must never mutate prior execution records, student performance, or the effective prescription of a started/completed/closed workout. Retain the exercise source/snapshot integrity rules; regenerate a changed item snapshot from its authorized source rather than accepting client snapshot content.
- Enforce eligibility in a trusted RPC and serialize editing against execution creation by locking the parent assignment row in a consistent order. The student start path must take a conflicting lock on that same row before inserting an execution. Recheck for execution rows after acquiring the edit lock. A concurrent student start and coach edit must resolve to one complete order: either the edit commits first and the student starts the updated routine, or the execution starts first and the edit is rejected. Never permit a partial rewrite.
- The edit request must be scoped: replace the complete contents for a `SINGLE_DAY` assignment only when it has no executions; for `CYCLE`, replace only one named unstarted slot's title/items. Never accept a full-cycle replacement payload after the cycle has started, and never permit the edit to change cycle-wide settings or another slot.
- Keep published status; do not create a separate “revision” workflow or duplicate plans for this behavior. Return a specific user-facing error when a target is locked because it has started or has history. UI disables only locked scope and explains that past/in-progress workouts do not change.

Enforce RLS/grants for coach-owned single-day/cycle plans, student-own starts/checks, and coach-scoped progress reads. Enforce the one-start-per-student/actual-date rule transactionally against concurrent start requests; closed-incomplete and completed executions are immutable/read-only. Preserve snapshot, tenant, coach, and student ownership in backfill. CU-04 actual exercise performance and RIR/RPE remain separate from CU-03 prescriptions.

An assigned exercise must retain the full `Exercise` definition: name, series, reps, weight, work duration when present, rest, emoji, muscles, instructions, tips, difficulty, and video reference when present. Keep the exercise catalog's defaults separate from assignment-specific prescription overrides. Published assignments must not lose or silently inherit changed exercise details; preserve the published version with an immutable reference or snapshot. The current contract makes `videoUrl` optional, so show an explicit unavailable state when an exercise has no video unless product requirements later make it mandatory.

Treat exercise video as a validated media reference, not arbitrary iframe/HTML content. Current behavior accepts supported YouTube references for inline playback and displays other valid HTTPS URLs as external links; published assignments retain the video URL in their immutable exercise snapshot. Profile avatars and gym logos use the separate public `profile-media` bucket described above. Any private exercise media or additional Storage bucket requires its own access and credential policy without breaking library reads, assignment snapshots, or student playback.

## Progress Model

Keep these separate:

- Target load.
- Actual load.
- Prescribed repetitions versus actual repetitions.
- RPE.
- RIR.
- Set completion.
- Workout session.
- Historical record.
- Personal record.
- Coach-entered biometric measurement.

Keep RIR and RPE as separate measurements captured per set. RIR ranges from 1 to 10 and RPE from 0 to 100%; do not infer one from the other. Any scale labels or anchors beyond those ranges must not be invented.

For CU-04, persist the workout session, the prescribed sets/reps, and one actual repetitions/load/completion/RIR/RPE record per prescribed set (`routine_execution_sets`); legacy per-exercise rows remain historical and readable. For CU-04B, persist coach-authored dated biometric measurements as a separate source of progress. Derive daily, weekly, streak, cycle-progression, and profile metrics from repository-owned records, not independent mock totals. Offline event queues and conflict resolution are deferred until separately specified; do not imply offline support from localStorage.

Biometric contract (planning only): record tenant, student, recording coach, measured-at date/time, metric key, numeric value, unit, and audit timestamps. Define the allowed metric catalogue, optionality, corrections/history, and profile visibility before implementation. The student may read their own records; writes are coach-only and scoped to the coach's active tenant and owned student.

## Offline Model

Offline support requires an event/sync model, not only a localStorage write. Keep local drafts/events separate from server records, use stable event IDs and timestamps, define retry and conflict behavior, and expose sync status. Prefer IndexedDB for non-trivial workout logs; use localStorage for small preferences or drafts.

## Authentication Data

Session, profile, role, and tenant are different state concepts. Validate tenant ownership and profile status after authentication. Never trust client-provided tenant IDs, roles, permissions, or feature flags.

CU-01 uses `src/data/authRepository.ts` and `src/app/session/AuthProvider.tsx`. Public self-signup is disabled. Provision profiles only through trusted local administration for development or secured server-side processes; the browser must not choose a role or `tenant_id`. The local smoke test `scripts/smoke-cu01-local.ps1` verifies signup denial, password sign-in, `getUser`, and the caller's own profile read, then deletes its transient user. `super_admin` is routed to the platform admin (`PlatformAdmin`) and `user_general` remains blocked until its modules exist; neither is mapped to coach/student screens.

CU-01B is the trusted membership-onboarding flow: the coach UI calls `supabase/functions/invite-personalized-member`, which validates the caller session and active coach profile, derives the tenant server-side, sends/links the Auth invite, and marks unlinked failed attempts as failed. It does not enforce `tenants.max_clients`. The invitee follows the emailed link, verifies the invited Auth session, sets a password (minimum 10 characters), and submits a display name; `supabase/functions/accept-personalized-invitation` then calls `accept_personalized_invitation` to atomically activate a `user_personalized` profile. A linked member's expired access link can be resent and does not deactivate the account; the member remains active until disabled by the coach-admin. This is separate from group-class booking, and personalized workouts are programmed by the coach for the user. Local development uses Supabase's email catcher; hosted Auth email/redirect settings are managed outside client code and their current status belongs in `project-status.md`.

Email sender policy: production Auth/invitation messages use one platform-controlled, domain-authenticated transactional sender across gyms; gym name and inviter identity belong in validated message content, not a coach-selected From address. Add a Reply-To only from trusted, verified contact data. Per-tenant sender domains require a separate domain-verification and credential-management feature. The Gmail SMTP helper is for local real-delivery testing only; its Gmail account is not the production sender and its App Password must not be committed or placed in Vite variables.

An invitation joins a person to the gym and grants app access; it does not reserve a class. Current CU-01B provisions personalized members only: the invitation row has no service-track field and acceptance always creates `user_personalized`. Before group access is enabled, extend onboarding to select personalized, group classes, or both. Keep one Auth identity/profile per member and represent service access in a server-owned `member_service_access` (or equivalent entitlement) relation; do not add a `both` role. A dual-access member sees published coach-assigned programming as the primary home and group classes as a separate destination. Group-class schedules/bookings and personalized assignments/execution remain separate domain data and states. `tenants.max_clients` is not enforced by current personalized membership operations; do not count pending invitations against it or use it for class capacity. Any future unique-member limit needs a separate product decision and implementation. Record the responsible coach explicitly on the personalized access/assignment; `tenant_invitations.invited_by` is only the invitation audit actor.
