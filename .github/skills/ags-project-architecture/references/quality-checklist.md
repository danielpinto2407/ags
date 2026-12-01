# AGS Quality Checklist

## Architecture

- Is CU-07 divided into reusable platform slices instead of a single monolithic super-admin page?
- Were all new sections/components referenced by a real parent and verified by search/lint/typecheck? Were obsolete implementations, exports, imports and dead branches removed immediately after extraction?
- Did the closeout update `project-status.md` with completed work, next step, verified commit/migration/deployment state and remaining risk before ending?
- Did large-screen extraction preserve public handlers/repository APIs and keep mutations in existing hooks/services rather than moving SDK calls into presentational components?
- Are `PlatformShell`, tenant selector, tenant summary, resource list/table, form shell, status badge, confirmation and feedback states extracted only if repeated behavior is real, not speculated?
- Does platform navigation expose only implemented modules and keep future plans visibly deferred?
- Does the screen preserve one responsibility per repository/domain/component and avoid direct Supabase calls in screens/components?
- Can the equipment option manager be reused for future tenant catalog taxonomies without importing exercise/program domains?


- Does the change map to a documented use case?
- Is actor, tenant, role, status, and feature-flag scope explicit?
- Does each module have one responsibility and one reason to change?
- Do dependencies flow inward from UI to feature/data boundaries without domain-to-UI coupling?
- Were existing modules searched and reused before adding abstractions?

## Data and State

- Does every platform write require an active `super_admin` profile and remain separate from coach/student tenant authorization?
- Can an active super-admin read/create/update/archive/restore tenant equipment options without cross-tenant leakage?
- Are tenant IDs, subdomains, names and option positions validated before insert/update, including duplicate names and ordering conflicts?
- Are archived options excluded from future exercise selection but retained in existing exercise snapshots/history?
- Is renaming an equipment option label non-destructive to existing assignments and catalog snapshots?
- Are tenant themes, features and plans separate persisted concepts, with server-side fallback and independent authorization?
- Does `max_clients` remain non-operational unless a separate product decision explicitly introduces a gym-wide cap or plan policy?
- Are destructive tenant/profile/actions confirmed and represented as loading, success, error and retry states?
- Is platform audit metadata append-oriented and free of passwords, secrets, raw CSS or unnecessary personal payloads?


- Is the domain model explicit and typed?
- Is data access behind a repository or service?
- Are browser APIs and SDKs isolated behind adapters?
- Are writes immutable and scoped to the correct tenant, student, date, and entity?
- Are drafts, published data, offline events, failures, and synchronized records distinct?
- Are target load, actual load, RPE, completion, and history distinct?
- Are external and persisted payloads validated?
- Does an assigned exercise retain its complete catalog detail (including instructions, tips, difficulty, and video reference) while keeping prescription overrides separate?
- Are mock and Supabase modes explicit, with no silent fallback or accidental mixing of data sources?
- Are local sample seeds idempotent, tenant-scoped, stable-ID, and free of fake Auth users or real personal data?
- Does CU-03 use the unified `SINGLE_DAY`/`CYCLE` plan model? Is a single-day program tied to its selected date, while cycle-day slots are ordinal plan positions and never calendar-date assignments?
- Are cycle slots ordered and complete (N slots, one routine each), with per-exercise progression and a nonnegative additional-repeat count yielding `1 + additional` total iterations?
- Does the student log actual reps/load/completion once per exercise, independent of prescribed set count, with progress derived from completed exercises / prescribed exercises rather than per-set records?
- Does the student log actual reps/load and completion once per exercise, independent of prescribed set count, while the coach's prescribed sets/reps remain visible as the target? Is progress derived from completed exercises / prescribed exercises rather than per-set logs?
- Can only the active coach who owns the student and authored the published assignment read that assignment's executions? Are same-tenant non-owner and cross-tenant reads denied, and are coach views read-only?
- Can a coach edit only published training without executions, while any started/completed/closed workout stays immutable? Are untouched cycle slots editable independently, cycle-wide settings locked after first start, and edit/start races serialized server-side?
- Can the coach inspect dated execution status, derived exercise-completion percentage, and each exercise's prescription beside actual reps/load/unit, RIR, RPE, and completion without duplicating or mutating student records?
- Is the student clearly told that the coach assigned to the published routine can review the workout progress and actual exercise records?
- Are student executions tied to the selected plan/routine/slot and actual execution date, with one start per student/calendar day, same-day-only resume, day-end close/frozen progress, next-day eligibility, and concurrency-safe enforcement?
- Are drafts hidden from students and published plans/routines visible only to their owner? Does the migration preserve tenant/coach/student ownership, prescriptions, and immutable snapshots before retiring date-bound routes?
- Does invitation provisioning happen server-side, with role/tenant assigned by trusted code?
- Does personalized invitation/acceptance/reactivation avoid enforcing `tenants.max_clients` or reserving class seats? Keep any future per-class capacity separate.
- Does invitation acceptance grant gym app access without booking a class, and does post-login navigation follow the server-authorized service track?
- Does invitation acceptance require the member to set a reusable password, verify the invitation email/session, and allow a subsequent password login?
- Are demo workout routines/metrics clearly separated from actual member assignments after onboarding?
- Does personalized programming take priority for personalized members, while group-only discovery/booking remains gated until CU-10 is implemented?
- Can one member hold both service entitlements under one Auth identity, with personalized programming primary and group-class data/navigation separate?
- If a future product decision introduces a gym-wide membership cap, is it defined separately from personalized training and per-class group capacity?
- Is the responsible coach relationship explicit rather than inferred permanently from who sent the invitation?

## UI and Visuals

- Is the platform shell neutral and operational rather than using one gym tenant's branding?
- Are tenant names, subdomains and statuses clear, and can users distinguish active, suspended and archived states without relying on color alone?
- Are create, rename, archive and restore actions labeled by effect and confirmed where destructive or externally visible?
- Does the equipment manager have search/filter only if the list is large enough to justify it; is an empty tenant and an empty search state distinct?
- Are repeated platform forms, tables, toasts, dialogs and feedback patterns reused rather than duplicated per module?
- On phone and desktop, do tenant lists collapse or stack without horizontal overflow and remain operable with keyboard/focus?


- Is the user/goal/current context clear, and was the existing flow inspected before choosing a UI pattern?
- Does all visible copy describe the user's situation/action in familiar Spanish rather than expose backend or state terminology such as RLS, RPC, UTC, or “solo lectura”?
- Are stored timestamps/timezones kept separate from calendar presentation? Does the displayed day match the product's user-facing calendar contract without leaking storage implementation details?
- Do action labels describe the actual effect (open, start, save, complete)? Is the persisted start/completion event distinct from merely opening or expanding a form?
- If a screenshot or visual proposal was supplied, does the rendered interaction match its content order, grouping, expansion behavior, and mobile hierarchy at a comparable viewport?
- Were all visible labels and status colors reviewed in normal, completed, in-progress, incomplete, and historical states against the active tenant palette, with non-color status cues?
- Does the coach's progress view make the student, routine/date, completion status, and prescribed-versus-actual values clear, with distinct empty, in-progress, completed, and closed-incomplete states?
- Is the chosen interaction pattern justified by the task and consistent with product/data constraints, rather than selected only for implementation convenience?
- Are primary path, decisions, validation, loading, empty, error, success, and permission states explicitly considered? Does empty-state copy reflect actual data?
- Were the relevant official accessibility/platform references checked for new or complex interactions, and are semantics, keyboard/focus, accessible names, and feedback correct?
- Was the changed task exercised in a browser at phone and desktop widths without unsafe Production writes?
- Does the feature use the validated tenant's body/display fonts, Tailwind `brand-*`, zinc/status colors, spacing, radii, borders, shadows, and responsive patterns, with fallbacks only when tenant data or client support is unavailable?
- For tenant emails, were body/display fonts, logo, colors, shared layout and fallback behavior traced from tenant data through each delivery path and checked in rendered messages? Does the evidence distinguish static template parity from actual font loading and email-client support?
- Are visual tokens centralized rather than duplicated in screens?
- Are loading, empty, error, success, offline, and permission states represented?
- Does every visible control have real behavior or an explicit disabled state?
- Is the Spanish UI preserved?
- Is tenant branding typed, validated, safely mapped to CSS variables, and given a fallback?

## Security and Integration

- Are all super-admin repositories protected by server grants/RLS or trusted RPCs, not only hidden platform routes?
- Do pgTAP tests cover platform super-admin access, coach/student denial, cross-tenant reads/writes, suspended tenant scope and archive/restore behavior?
- Are tenant subdomain/theme/feature/plan writes validated and audited?
- Does platform UI never expose service-role keys or accept role/tenant IDs as trusted browser input?


- Is authorization enforced server-side rather than by hidden navigation?
- Is tenant isolation enforced through backend policies such as RLS?
- Do RLS tests cover inactive profiles and suspended tenants, including allowed self-status and coach administration reads?
- Do invitation tests cover unauthorized coaches, wrong tenant, email mismatch, duplicate/pending invite behavior, and expired/replayed invitations without asserting a personalized capacity limit?
- Are only public client configuration values exposed to Vite?
- Are service-role keys and secrets excluded?
- Do production Auth emails use a platform-controlled, domain-authenticated sender rather than a tenant-supplied From address? Are local Gmail credentials isolated from Vite and Git?
- Is the integration the simplest functional approach that preserves a replacement path?

## Verification

- `npx supabase test db` passes for database migrations and RLS changes.
- `scripts/smoke-cu01-local.ps1` passes for local Auth/session/profile changes and cleans up its temporary account.
- `npm test` passes for unit tests covering the changed behavior.
- `npm run lint` passes.
- `npm run typecheck` passes.
- `npm run build` passes.
- Relevant behavior was manually tested.
- The personalized MVP is verified end to end from invitation email through a student completing a published routine; group-class flows are not represented as delivered.
- No unrelated files or generated artifacts were changed.
