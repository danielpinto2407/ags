---
name: ags-component-catalog
description: "Use whenever adding, changing, styling, reviewing or refactoring any AGS UI: screens, forms, fields (text, select, password, date, phone), buttons, modals, cards, headers, navigation, empty/loading/error states, lists or visual tweaks, even if the request does not mention components or reuse. Provides the unified component catalog and the mandatory reuse-before-create procedure that prevents duplicated UI code."
---

# AGS Component Catalog

## Purpose

Single inventory of reusable UI in AGS and the mandatory procedure to consult it, so new work reuses existing components instead of duplicating them. The catalog is [references/component-catalog.md](references/component-catalog.md) (Spanish, organized by category with props, behavior and real consumers).

## Mandatory Procedure (every UI addition or adjustment)

1. **Consult the catalog first.** Open `references/component-catalog.md`, start with section 0 ("Decisión rápida") and the category you need. Do this before writing any JSX, class string or hook.
2. **Reuse in this order:** shared component in `src/components/` → existing colocated component in the same feature → shared hook/domain helper → extend an existing component with a small, typed prop or variant → create a new component (last resort).
3. **Never** recreate field, button, modal, feedback, empty/loading, list-pagination or progress markup that a catalog entry owns. Never copy a pattern listed in section 12 ("Duplicación conocida"); if you touch that area, migrate it to the target primitive or record why not.
4. **Promote, don't copy:** if a colocated component (section 8) is needed by a second feature, move it to `src/components/` with typed props instead of duplicating it.
5. **New component rules:** only with a real consumer; props-driven, Spanish copy, tenant CSS variables, no Supabase/`fetch`/storage/repository calls; colocate it when used by one feature; keep files ≤ 300 lines.
6. **Update the catalog in the same change** when you create, rename, extend (props/variants), move or delete a component, or change its consumers. `src/domain/sharedUiContract.test.ts` fails if a `.tsx` in `src/components/` or a `src/screens/` subfolder is missing from the catalog.
7. **State the decision** in your response: which catalog entries you reused, extended or created and why an existing one did not fit.
8. **Close every consolidation with a test.** When you create a primitive or migrate a duplicated pattern to one, add a rule to `src/domain/uiPrimitivesContract.test.ts` (or `sharedUiContract.test.ts`) that fails if the old pattern returns, and prove it catches a sample violation. Written rules alone are not enforcement. Exceptions must be explicit, short allowlists in the test, justified in the catalog.

## Enforced today (`uiPrimitivesContract.test.ts`, `sharedUiContract.test.ts`)

- No raw `<button>` outside `AppButton`, `AppIconButton`, `AppToggleButton`, `AppSurfaceButton`, `StatusToggle`, `SelectModalField`.
- No `<input>` outside `AppInput`/`DateField`/`PasswordField`/`ProfileImagePicker`/`SelectModalField`, except `type="checkbox|range|color"`.
- Links that look like buttons use `getAppButtonClassName`; no clickable `div`/`span`/`li`/etc. and no `role="button"` (`ModalShell` stop-propagation is the only exception).
- No hard-coded command colors (`bg-brand-* text-white`, `hover:bg-brand-action-hover`) or `app-button*`/`app-icon-button*`/`app-toggle-button*`/`app-surface-button` classes outside the button primitives.
- No raw `<select>`/`<textarea>`, `fieldClass`, hand-written error boxes or dashed empty text, native dialogs, hand-written progress bars/status labels, and every shared component listed in the catalog.

Not enforced (relies on these rules and review): list/card layouts, spacing, copy, and catalog prop accuracy.

## Related Rules

- Architecture, data boundaries and validation: `../ags-project-architecture/SKILL.md`.
- Visual tokens and primitive behavior contracts: `../ags-project-architecture/references/visual-system.md`.
- UX flow, lists and accessibility: `../ags-project-architecture/references/ux-ui-practice.md`.
- Closeout: run `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` (includes the catalog coverage test).
