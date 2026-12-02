# AGS Local Test Accounts

Persistent, documented accounts in the **local** Supabase database so agents can test without creating and deleting users each time. They never exist in Production and must never be created there.

## Accounts

All use the password `LocalDevOnly-2026!` (valid only against the local stack; it is not a secret).

| Email | Role | Tenant | Linked coach | Use for | Open at |
|---|---|---|---|---|---|
| `fixture-coach-a@example.test` | `coach_admin` | `ags` (AGS GluteHouse (Local)) | - | Coach flows: students, routine editor, library, review, comments | `http://127.0.0.1:5173/` |
| `fixture-student-a@example.test` | `user_personalized` | `ags` | Coach A | Student flows: routines, training, progress, comments | `http://127.0.0.1:5173/` |
| `fixture-superadmin@example.test` | `super_admin` | none | - | Platform admin: tenants, equipment, coaches, audit | `http://127.0.0.1:5173/platform` |
| `fixture-coach-b@example.test` | `coach_admin` | `gym-b` (Gimnasio B (Fixture)) | - | Cross-tenant isolation checks | see "Tenant B" |
| `fixture-student-b@example.test` | `user_personalized` | `gym-b` | Coach B | Cross-tenant isolation checks | see "Tenant B" |

Fixture accounts start with no routines or executions. Names shown in the UI end in "(Fixture)", for example "Hola, Coach A (Fixture)".

## Commands

Run from the project root with the local stack up (`npx supabase start`).

```powershell
powershell -File scripts\dev-fixtures.ps1 -Action ensure      # create or repair accounts (idempotent, resets passwords)
powershell -File scripts\dev-fixtures.ps1 -Action status      # list fixtures, roles, tenants and coach links
powershell -File scripts\dev-fixtures.ps1 -Action reset-data  # delete fixture routines, executions and comments, keep accounts
npm run dev -- --host 127.0.0.1 --port 5173                   # app at http://127.0.0.1:5173/
npx supabase functions serve                                  # needed for the platform "Coaches" tab and invitations
```

Run `ensure` first if `status` is empty (for example after `npx supabase db reset`). The script refuses to run against anything but the local API.

## Rules for agents

- Prefer these accounts over creating new ones. Use `scripts/dev-test-user.ps1` only for a one-off throwaway account, and delete that one afterwards.
- Do not delete fixture accounts. After a test that creates workout data, run `reset-data` so the next run starts clean (or tell the user what was left behind).
- Platform audit events are append-only and reference the acting super admin, so a fixture super admin that has acted cannot be deleted. That is why these accounts are persistent.
- Browser login on `localhost` resolves the default tenant `ags` (`VITE_DEFAULT_TENANT_SUBDOMAIN`). Coach A and Student A work directly; the super admin works at `/platform`.
- Never test against Production with these accounts or create fixtures there. Production writes need explicit user approval.
- Other local `dev-*` accounts (`dev-superadmin`, `dev-invited-coach*`, `dev-student-new`, `dev-tmp-superadmin`) are historical leftovers. Do not rely on them.

## Tenant B (cross-tenant checks)

`gym-b` is the second active local tenant. For API or SQL checks sign in with the Tenant B accounts and verify that tenant A data is not readable or writable (the pgTAP suites cover this at database level). To use Tenant B in the browser, start Vite with the default tenant overridden:

```powershell
$env:VITE_DEFAULT_TENANT_SUBDOMAIN = 'gym-b'; npm run dev -- --host 127.0.0.1 --port 5173
```

The other local tenants are `pausedgym` (SUSPENDED) and `deploytest` (SUSPENDED); use them to check suspended-tenant behavior.

## Maintenance

When a new role, tenant state or scenario needs a persistent account, add it to the `$fixtures` list in `scripts/dev-fixtures.ps1`, run `ensure`, and update the table above in the same change.
