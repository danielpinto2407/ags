---
name: ags-project-architecture
description: "Use whenever changing, planning, reviewing, refactoring, or debugging AGS GluteHouse behavior, screens, data, Supabase/RLS, product requirements, or project architecture, even if the request does not explicitly ask for architecture guidance. Provides the canonical multi-tenant product context, data boundaries, visual system, implementation workflow, and validation rules for this React/Vite application."
---

# AGS GluteHouse Architecture

## Purpose

Use this skill as the canonical routing layer before changing AGS. Load only the reference needed by the task; do not copy detailed product, SQL or UI rules into chat context.

## Fast Routing

- Product scope, actors and acceptance: [references/product-context.md](references/product-context.md).
- Roles and server/UI authorization: [references/roles-and-permissions.md](references/roles-and-permissions.md).
- Data, RLS, migrations and lifecycle: [references/data-contracts.md](references/data-contracts.md).
- UX/task/accessibility guidance: [references/ux-ui-practice.md](references/ux-ui-practice.md).
- Visual tokens and component reuse: [references/visual-system.md](references/visual-system.md).
- Implementation and validation sequence: [references/feature-workflow.md](references/feature-workflow.md).
- Verified live state and next milestone: [references/project-status.md](references/project-status.md).
- Final checks: [references/quality-checklist.md](references/quality-checklist.md).

## Default Procedure

1. Read `project-status.md` and the relevant owning reference.
2. Identify the smallest local owner: file, symbol, failing behavior or test.
3. State one falsifiable local hypothesis and one cheap check.
4. Search existing components, hooks, types, repository methods and tests before adding abstractions.
5. Make the smallest reversible edit.
6. Immediately run the narrowest executable validation.
7. Expand only if needed, then finish with lint, typecheck, build and relevant browser/database tests.

## Hard Boundaries

- `src/screens/` compose workflows; `src/components/` reuse presentation; `src/domain/` remains pure; `src/data/` owns SDK and persistence calls.
- Screen components must not call Supabase, `fetch`, or browser storage directly.
- Mutations stay in repositories/hooks/services; privileged operations stay in trusted Edge Functions.
- Every change preserves tenant scope, profile status, role policy, async states and Spanish UI behavior.
- Reuse existing primitives before creating shared abstractions. One component is private or removed if it has no real reuse surface.
- Never claim deployment, email, browser or database behavior that was not directly observed.

## Material Change Checklist

Before implementation:
- Is the use case, actor, tenant and acceptance behavior clear?
- Is there an existing owner, repository or primitive?
- Could this affect RLS, migrations, Auth, deployment or tenant branding?

Before closeout:
- Update `references/project-status.md` in the same change so it never leaves implementation, migrations, validation, deployment or blockers stale. Report status proactively in the final response.
- Search old names/imports/implementations and remove dead code.
- Run the narrow test first, then lint/typecheck/build and relevant pgTAP or browser checks.
- Update `project-status.md` only for focus, blocker, release state or material validation evidence.

## Eval Maintenance

Update [evals/trigger-evals.json](evals/trigger-evals.json) when discovery phrases change. Update [evals/evals.json](evals/evals.json) when AGS scope or acceptance rules materially change. Test positive and near-miss queries; do not claim a benchmark unless an execution runner was used.

## Source-of-Truth Order

If references conflict, follow intended product behavior from `product-context.md`, verified implementation/deployment from `project-status.md`, and persistence/security from `data-contracts.md`; do not blend contradictory contracts silently.

## Quality Loop

- Update `evals/evals.json` for material scope or acceptance changes.
- Update `evals/trigger-evals.json` after frontmatter-description changes.
- Keep positive and near-miss trigger coverage; do not claim benchmark execution when only manual/static validation was possible.
