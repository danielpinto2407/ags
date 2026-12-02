---
description: "Run a scoped AGS validation and report failures precisely"
agent: "agent"
argument-hint: "Change, feature or file to validate"
---

Read only relevant tests and commands for the supplied change. Run the narrowest failing check first, then lint/typecheck/build or pgTAP as applicable.

Cover the relevant matrix: role/tenant scope, loading/empty/error/permission states, responsive/ARIA behavior, repository/API behavior, migrations/RLS, browser persistence, and external/email behavior only if that surface changed.

Report:
- What was tested
- Pass/fail count
- Exact remaining failure or risk
- No claims beyond observed evidence

For browser work, use the persistent local fixture accounts in `references/local-test-accounts.md` (`scripts/dev-fixtures.ps1 -Action ensure|status|reset-data`) and run `reset-data` afterwards if the test created workout data; create a throwaway account only for a one-off need and delete it. Do not modify Production without explicit approval.
