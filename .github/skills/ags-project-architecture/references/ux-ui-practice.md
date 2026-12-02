# AGS UX/UI Practice

Use this guide before designing or changing a user-facing flow. It supplements `visual-system.md`: the visual system defines the existing brand language; this guide defines how to evaluate whether an interaction serves the user well. A familiar AGS style is not, by itself, evidence that the flow is clear or usable.

## Before UI Implementation

For every new flow or material change to an existing one:

1. **Name the user and task.** Identify the role, goal, trigger, frequency, device/context, and what success means. Use the relevant CU acceptance behavior; do not invent product policy to make a screen easier to build.
2. **Inspect the current experience.** Follow the existing flow in the browser or code, including its entry and return paths. If the user supplies observations, screenshots, or corrections, treat them as primary evidence and preserve them as requirements.
3. **Map the interaction before the layout.** Write a short flow or screen outline covering the main path, decisions, validation, and loading, empty, error, success, and permission states. Identify destructive, irreversible, or externally visible actions and keep them explicit and confirmable.
4. **Choose a pattern with a reason.** Reuse an existing component when it fits. Otherwise compare at least one plausible alternative for navigation, data entry, feedback, and recovery. Prefer the least surprising pattern that makes the user's next action and current state clear; do not add controls that have no working behavior.
5. **Check the relevant guidance.** Consult the sources below when the pattern is new, complex, safety/privacy-sensitive, or has accessibility implications. Record the chosen pattern and any important trade-off in the issue/PR or task notes for substantial work; no standalone design document is required for a small change.

The short design rationale should answer: **Who is doing what? What states and edge cases matter? Why this interaction pattern? How will we verify it?**

## Source Hierarchy

- **Product and data truth:** `product-context.md`, `data-contracts.md`, and the owning repository/domain types. These determine what the app may promise and which data/actions are allowed.
- **Observed user evidence:** current browser behavior, production-safe observations, user testing, supplied screenshots, and direct user feedback. An observed mismatch can justify changing the UI, but not silently changing business rules.
- **Existing AGS system:** `visual-system.md`, shared components, tenant theme tokens, and nearby screens. Reuse these unless they conflict with task clarity, accessibility, or responsive behavior; if so, explain the exception and fix the reusable pattern where appropriate.
- **Platform and accessibility guidance:** use official, current references relevant to the specific control. Prefer W3C [WCAG 2.2](https://www.w3.org/TR/WCAG22/), the [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/), and [MDN HTML elements](https://developer.mozilla.org/en-US/docs/Web/HTML/Element) for semantics, keyboard interaction, focus, forms, dialogs, and error feedback. For a service-specific interaction, consult that service's official design/API guidance.
- **Secondary UX research:** use reputable, relevant guidance for a genuine unresolved question. State which evidence applies; do not present generic heuristics as user research or spend time browsing for a pattern already established and working in AGS.

When sources conflict, follow product/security constraints first, then accessible platform semantics, then the AGS visual system. Surface unresolved product choices instead of deciding them through layout.

## Platform Super-Admin Checks

- Separate the platform shell from tenant branding. Platform text, status, tables and forms should be neutral and operational, not inherit a gym's tenant palette as an identity.
- Make the current tenant explicit. The user must see tenant name/subdomain/status before editing tenant-scoped options or data.
- Prefer tenant selector plus resource list for platform workflows; use tabs or nested sections only when the same tenant context has multiple peer configuration areas.
- Use one reusable resource-manager pattern for equipment and future tenant taxonomies: search/filter if justified, active/archived sections, persistent name input, save, archive/restore and explicit success/error feedback.
- Confirm destructive or externally visible actions. Suspension, subdomain changes, role reassignment and billing actions need target and consequence text before submission.
- Show no cross-tenant data by accident. If a request fails permission or tenant scope, show a neutral permission state and a safe retry/back path.
- Platform rows must remain usable at narrow widths: stack tenant selector/content, keep action icons keyboard-accessible, and avoid dense tables that require horizontal scrolling where cards or list rows are clearer.

## Interaction And Visual Checks

- Make hierarchy follow the task: show the current context, the primary action, and the consequence before secondary detail. Keep repeated operational screens scannable rather than turning them into decorative dashboards.
- **Write for the person, not the implementation.** UI copy must describe the user's situation, available action, or consequence in familiar Spanish. Do not expose backend, database, authorization, transport, or internal state terminology (for example `UTC`, `RLS`, `RPC`, `solo lectura`, enum names, or retry mechanics) just because it appears in the domain contract. Translate the underlying rule into task language; use technical terms only when the user must make a real technical choice.
- **Treat date/time storage and date/time presentation as separate decisions.** Persisting execution timestamps in UTC does not mean the interface should label dates “UTC”. Render calendar dates in the user-facing calendar agreed for the product (user or tenant timezone) and keep eligibility consistent with the backend. If the timezone boundary can change whether an action is available, explain the practical consequence in user language and make the displayed day unambiguous. Never add timezone jargon as a substitute for resolving that product contract.
- **Name states by their human meaning.** Avoid exposing “read-only” as a generic status. Say what happened and what remains possible, such as a completed workout with its saved results, or an unfinished workout that has ended and can still be reviewed. Do not imply editing, resuming, or starting is available when it is not.
- **Make action labels match their actual effect.** A visual Play action usually communicates that an activity starts. If it only opens an inline form and the persisted activity starts later, communicate that distinction at the point of action and in the expanded state; do not claim that execution started until the backend records the defined start event. Preserve explicit product decisions about when a routine starts.
- **Honor user-supplied visual references as acceptance criteria.** Translate a screenshot or described layout into observable requirements (content order, grouping, card/expand behavior, status placement, and responsive intent), then compare the local result at a matching viewport. Do not treat the screenshot as loose inspiration when the user specified the interaction.
- **Review the rendered words and colors, not only component semantics.** Before closing a UI task, scan every visible label in each exercised state. Verify wording, grammar, status meaning, and tenant palette together. Do not apply a default semantic green to success states when it clashes with the active brand; preserve redundant status cues such as text and icons so meaning never depends on color alone.
- Match controls to the action: text/number/date input for values, select/menu for bounded options, checkbox/toggle for independent binary state, tabs for peer views, slider only for a continuous bounded scale, and a button for an action. Do not use a visual control whose behavior differs from its familiar meaning.
- Make labels persistent and specific. Placeholder text is an example, not the only label. Explain constraints before submission and identify errors next to the relevant field in Spanish.
- Preserve user input when validation or network requests fail. Prevent accidental double-submit, show progress, confirm success, and provide a safe retry/recovery path.
- Distinguish loading, empty, unavailable, permission-denied, and error states. An empty state must describe the actual data state and offer only a valid next step; do not imply missing data is a system failure or hardcode a status that should be data-derived.
- Destructive or externally visible actions (invite/send, publish, archive, activate/deactivate, upload/replace) must be clear about target and consequence. Do not test them against Production unless explicitly authorized; prefer a local test fixture or read-only inspection.
- Use semantic HTML before ARIA. Ensure keyboard operation, visible focus, meaningful accessible names, correct roles/states, and announcements for asynchronous result/error changes. Avoid custom ARIA widgets when a native control works.
- Check text zoom/wrapping and at least a narrow phone viewport plus a desktop viewport. Avoid horizontal overflow, clipped labels, overlapping controls, and touch targets too small for the task; inspect long Spanish names/content and empty/error/loading variants.
- Use tenant/role data truthfully. Provide stable branded/person icons when media is absent or fails, and never render broken-image placeholders or sample values as real records.
- **Lists that can grow (cards, history, people):** rows are compact by default (≈70 px on phone) with the identifying name, one key attribute and the primary action visible; detail expands in place through a disclosure button (`aria-expanded` + `aria-controls`, one open at a time on phone). Frequent actions (copy, edit, toggle) stay reachable without expanding, with touch targets ≥ 40 px and text ≥ 12 px. Pick one growth pattern per list: **"Cargar más" with a visible "Mostrando X de Y"** (default; keeps scroll position and works on phones), numbered pagination only when users must jump to a page, never infinite scroll (the footer becomes unreachable) and virtualization only past a few hundred visible rows. Keep search/filters above the list, reset to the first page when they change, announce the count with `aria-live="polite"`, and keep empty/loading/error states. Client-side lists use `useIncrementalList` (page of 20); server lists use `usePagedHistory` with `.range()` plus one extra row to detect more pages. Both render `LoadMoreFooter`.

## Verification Before Closeout

Verify a task scenario, not just that the page renders:

- Read the UI as the intended person with no source-code context. Can they explain what happened, what they can do next, and what a primary button will do without learning backend terminology?
- Compare the supplied reference against the rendered screen at the closest available viewport. Check hierarchy, grouping, status placement, and the exact open/closed interaction, not merely whether all controls exist.
- Review date boundaries and completed, in-progress, incomplete, unavailable, and historical states. Confirm what the calendar means to the person and that labels do not reveal internal storage timezone or implementation state.
- Can the intended role reach the feature, understand what is current, and complete the primary task without guessing?
- Do validation, cancel/back, retry, duplicate submission, empty data, slow/failing request, and permission-denied paths preserve safe state and give clear feedback?
- Does the visible state match persisted data after navigation/reload where persistence is expected?
- Are read-only paths actually read-only, and are writes scoped/authorized by the backend rather than only hidden in the UI?
- Do keyboard/focus and accessible names work for the changed interaction? Does the layout remain usable on phone and desktop?
- For an audited live workflow, distinguish what was exercised from what could not be exercised due to missing data/permissions. Never create or alter Production records just to make a screen non-empty without explicit approval.

For substantial flows, write the manual test as a concise role + starting state + action + expected result sequence in the PR/task evidence. Keep visual preferences separate from verified usability findings.