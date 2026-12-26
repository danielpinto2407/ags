---
description: "Use when editing React, TypeScript, Tailwind, or screen/component files in AGS. Covers modularity, reuse, owned state, and dead-code checks."
applyTo: ["src/**/*.tsx", "src/**/*.ts"]
---

# AGS Frontend Modularity

- Before adding or adjusting UI, consult `.github/skills/ags-component-catalog/references/component-catalog.md` (mandatory) and reuse or extend a listed component before creating one. Update the catalog in the same change when a component is created, renamed, extended, moved or deleted.
- Keep screen parents as orchestration; state, mutations and loading/error decisions stay in hooks/repositories.
- Extract a repeated or independently owned responsibility only when it removes real complexity or matches an existing composition pattern.
- Reuse `ModalShell`, `StatusToggle`, `ConfirmModal`, `FeedbackMessage`, `AppButton`, `AppIconButton`, `AppToggleButton`, `AppSurfaceButton` (no raw `<button>`), `EmptyState`, `LoadingState`, `AppInput`, `AppTextarea`, `AppSelect`, `PasswordField` and `SelectModalField` before adding UI primitives.
- Presentational components receive typed props and handlers; they must not call Supabase, `fetch` or browser storage directly.
- Preserve Spanish copy, tenant/platform CSS variables and responsive behavior.
- No non-test file under `src/` may exceed 300 lines (enforced by `sharedUiContract.test.ts`). Split by moving pure rules to `src/domain/`, async state to hooks and presentation to colocated components.
- Screens consume hooks, not repositories, for async state; `sharedUiContract.test.ts` fails on any screen that imports a repository.
- New role screens are added with `React.lazy` inside `ScreenBoundary` in `ScreenRenderer`/`App`; never import them statically there (enforced by `sharedUiContract.test.ts`).
- Show stored timestamps with `formatTimestampDate` (Bogotá calendar day), not the UTC date slice of an ISO string.
- Split files that mix rendering, domain logic and data access. Avoid speculative exports and private-only abstractions.
- Before and after editing, search usages/imports and remove old implementations, inline duplicates and unused imports.
- Update shared UI contract tests when a responsibility or public component surface intentionally changes.
