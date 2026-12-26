---
name: ags-project-architecture
description: "Use whenever changing, planning, reviewing, refactoring, or debugging AGS GluteHouse behavior, screens, data, Supabase/RLS, product requirements, or project architecture, even if the request does not explicitly ask for architecture guidance. Provides the canonical multi-tenant product context, data boundaries, visual system, implementation workflow, and validation rules for this React/Vite application."
---

# AGS GluteHouse Architecture

## Purpose

Routing layer to use before changing AGS. Load only the reference the task needs; do not copy detailed product, SQL or UI rules into chat context.

## Fast Routing

- Where things live, data flow, known debt: [references/architecture-map.md](references/architecture-map.md).
- Verified live state and next milestone: [references/project-status.md](references/project-status.md) (older dated evidence: [references/project-status-history.md](references/project-status-history.md)).
- Product scope, actors and acceptance: [references/product-context.md](references/product-context.md).
- Roles and server/UI authorization: [references/roles-and-permissions.md](references/roles-and-permissions.md).
- Data, RLS, migrations and lifecycle: [references/data-contracts.md](references/data-contracts.md).
- UX, task flow and accessibility: [references/ux-ui-practice.md](references/ux-ui-practice.md).
- Visual tokens and component reuse: [references/visual-system.md](references/visual-system.md).
- Unified component catalog (mandatory before any UI addition or adjustment): [../ags-component-catalog/SKILL.md](../ags-component-catalog/SKILL.md) and its [catalog](../ags-component-catalog/references/component-catalog.md).
- Implementation order and validation: [references/feature-workflow.md](references/feature-workflow.md).
- Final checks: [references/quality-checklist.md](references/quality-checklist.md).
- Persistent local test users (emails, roles, URLs, reset commands): [references/local-test-accounts.md](references/local-test-accounts.md).
- Asking for work: `.github/prompts/ags-implementar.prompt.md` (template); the model-recommendation step lives in `.github/copilot-instructions.md`.

## Default Procedure

0. Give the model recommendation line required by `.github/copilot-instructions.md`; wait for confirmation on complex tasks.
1. Read `project-status.md` and the owning reference.
2. Identify the smallest local owner: file, symbol, failing behavior or test.
3. State one falsifiable hypothesis and one cheap check.
4. Search existing components, hooks, types, repository methods and tests before adding abstractions; for UI, consult the component catalog first.
5. Make the smallest reversible edit, then run the narrowest executable validation immediately.
6. Expand only if needed; finish with lint, typecheck, build, tests and relevant pgTAP/browser checks.

## Hard Boundaries

- `src/screens/` compose workflows; `src/components/` reuse presentation; `src/domain/` stays pure; `src/data/` owns SDK and persistence calls; async state and mutations live in hooks/repositories.
- Privileged operations stay in trusted Edge Functions; the browser never chooses role or tenant.
- Every change preserves tenant scope, profile status, role policy, async states and Spanish UI.
- Reuse existing primitives before creating shared abstractions; a component with no real reuse surface stays private or is removed.
- No non-test file under `src/` exceeds 300 lines.
- Never claim deployment, email, browser or database behavior that was not directly observed.

## Material Change Checklist

Before implementation: is the use case, actor, tenant and acceptance clear? Is there an existing owner, repository or primitive? Could it affect RLS, migrations, Auth, deployment or tenant branding?

Before closeout:
- Update `references/project-status.md` for any material change (focus, blocker, release state, validation evidence) and report status in the final response; skip it for pure formatting.
- Search old names/imports/implementations and remove dead code.
- Fix any document that contradicted the code you changed.
- Run the narrow test first, then lint/typecheck/build/tests and relevant pgTAP or browser checks.

## Source-of-Truth Order

Intended product behavior: `product-context.md`. Persistence and security: `data-contracts.md`. Verified implementation and deployment: `project-status.md`, then GitHub/Supabase/Vercel. Actual behavior: the code, migrations and tests; when a document disagrees with them, report it and fix the document. Do not blend contradictory contracts silently.

## Quality Loop

Update [evals/evals.json](evals/evals.json) when AGS scope or acceptance rules materially change, and [evals/trigger-evals.json](evals/trigger-evals.json) after description changes. Keep positive and near-miss trigger coverage; do not claim benchmark execution when only manual/static validation was possible.
