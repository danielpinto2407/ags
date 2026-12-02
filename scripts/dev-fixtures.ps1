param(
    [Parameter(Mandatory = $true)][ValidateSet('ensure', 'status', 'reset-data', 'delete')][string]$Action
)

# Persistent, documented LOCAL test accounts (see .github/skills/ags-project-architecture/references/local-test-accounts.md).
# Local Supabase only. Throwaway accounts for one-off checks still use scripts/dev-test-user.ps1.

$ErrorActionPreference = 'Stop'

$password = 'LocalDevOnly-2026!'
$gymB = @{ Subdomain = 'gym-b'; Name = 'Gimnasio B (Fixture)'; LegacySubdomain = 'smoketmp-1' }

# Coaches come before their students so the coach link can be resolved.
$fixtures = @(
    @{ Email = 'fixture-superadmin@example.test'; Role = 'super_admin'; Tenant = $null; Name = 'Super Admin (Fixture)'; Coach = $null },
    @{ Email = 'fixture-coach-a@example.test'; Role = 'coach_admin'; Tenant = 'ags'; Name = 'Coach A (Fixture)'; Coach = $null },
    @{ Email = 'fixture-student-a@example.test'; Role = 'user_personalized'; Tenant = 'ags'; Name = 'Alumna A (Fixture)'; Coach = 'fixture-coach-a@example.test' },
    @{ Email = 'fixture-coach-b@example.test'; Role = 'coach_admin'; Tenant = $gymB.Subdomain; Name = 'Coach B (Fixture)'; Coach = $null },
    @{ Email = 'fixture-student-b@example.test'; Role = 'user_personalized'; Tenant = $gymB.Subdomain; Name = 'Alumna B (Fixture)'; Coach = 'fixture-coach-b@example.test' }
)

$previousPreference = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
$statusLines = & npx supabase status -o env 2>&1 | ForEach-Object { $_.ToString() }
$ErrorActionPreference = $previousPreference

$localConfig = @{}
foreach ($line in $statusLines) {
    if ($line -match '^(API_URL|SERVICE_ROLE_KEY)="(.*)"$') { $localConfig[$Matches[1]] = $Matches[2] }
}

$apiUrl = $localConfig['API_URL']
$serviceRoleKey = $localConfig['SERVICE_ROLE_KEY']
if ($apiUrl -notmatch '^http://(127\.0\.0\.1|localhost):54321$') {
    throw 'Safety stop: this script only runs against the local Supabase API.'
}
if (-not $serviceRoleKey) { throw 'Local Supabase admin key was not returned by the CLI.' }

$adminHeaders = @{ apikey = $serviceRoleKey; Authorization = "Bearer $serviceRoleKey" }
$env:PGPASSWORD = 'postgres'

function Invoke-LocalSql([string]$Sql) {
    $result = & psql -h 127.0.0.1 -p 54322 -U postgres -d postgres -v ON_ERROR_STOP=1 -t -A -F '|' -c $Sql
    if ($LASTEXITCODE -ne 0) { throw 'Local SQL command failed.' }
    return ($result | Out-String).Trim()
}

function Get-AuthUserId([string]$Email) {
    return Invoke-LocalSql "select id from auth.users where email = '$Email'"
}

function Resolve-TenantId([string]$Subdomain) {
    $tenantId = Invoke-LocalSql "select id from public.tenants where subdomain = '$Subdomain'"
    if (-not $tenantId -and $Subdomain -eq $gymB.Subdomain) {
        $legacyId = Invoke-LocalSql "select id from public.tenants where subdomain = '$($gymB.LegacySubdomain)'"
        if ($legacyId) {
            Invoke-LocalSql "update public.tenants set subdomain = '$($gymB.Subdomain)', name = '$($gymB.Name)' where id = '$legacyId'" | Out-Null
            $tenantId = $legacyId
        }
    }
    return $tenantId
}

$fixtureIds = "(select id from auth.users where email like 'fixture-%@example.test')"

try {
    if ($Action -eq 'status') {
        Invoke-LocalSql @"
select u.email, p.role, p.status, coalesce(t.subdomain, '-') as tenant, coalesce(c.full_name, '-') as coach
from auth.users u
left join public.profiles p on p.id = u.id
left join public.tenants t on t.id = p.tenant_id
left join public.profiles c on c.id = p.coach_id
where u.email like 'fixture-%@example.test'
order by u.email
"@
        return
    }

    if ($Action -eq 'reset-data') {
        $deletes = @(
            "delete from public.routine_execution_comments where author_id in $fixtureIds or execution_id in (select id from public.routine_executions where student_id in $fixtureIds)",
            "delete from public.routine_execution_sets where execution_id in (select id from public.routine_executions where student_id in $fixtureIds)",
            "delete from public.routine_execution_exercises where execution_id in (select id from public.routine_executions where student_id in $fixtureIds)",
            "delete from public.routine_executions where student_id in $fixtureIds",
            "delete from public.routine_assignments where student_id in $fixtureIds or coach_id in $fixtureIds"
        )
        foreach ($sql in $deletes) { Write-Output (Invoke-LocalSql $sql) }
        Write-Output 'Fixture workout data removed (accounts kept).'
        return
    }

    if ($Action -eq 'delete') {
        foreach ($fixture in $fixtures) {
            $id = Get-AuthUserId $fixture.Email
            if ($id) {
                try {
                    Invoke-RestMethod -Method Delete -Uri "$apiUrl/auth/v1/admin/users/$id" -Headers $adminHeaders | Out-Null
                    Write-Output "Deleted $($fixture.Email)"
                } catch {
                    Write-Warning "Could not delete $($fixture.Email): audit events or other rows still reference it."
                }
            }
        }
        return
    }

    foreach ($fixture in $fixtures) {
        $tenantSql = 'null'
        if ($fixture.Tenant) {
            $tenantId = Resolve-TenantId $fixture.Tenant
            if (-not $tenantId) {
                Write-Warning "Tenant '$($fixture.Tenant)' does not exist locally; skipping $($fixture.Email)."
                continue
            }
            $tenantSql = "'$tenantId'"
        }

        $userId = Get-AuthUserId $fixture.Email
        if ($userId) {
            Invoke-RestMethod -Method Put -Uri "$apiUrl/auth/v1/admin/users/$userId" -Headers $adminHeaders -ContentType 'application/json' -Body (@{ password = $password } | ConvertTo-Json) | Out-Null
        } else {
            $created = Invoke-RestMethod -Method Post -Uri "$apiUrl/auth/v1/admin/users" -Headers $adminHeaders -ContentType 'application/json' -Body (@{
                email = $fixture.Email
                password = $password
                email_confirm = $true
            } | ConvertTo-Json)
            $userId = [string]$created.id
        }
        if ($userId -notmatch '^[0-9a-fA-F-]{36}$') { throw "Invalid user id for $($fixture.Email)." }

        $coachSql = 'null'
        if ($fixture.Coach) {
            $coachId = Get-AuthUserId $fixture.Coach
            if ($coachId) { $coachSql = "'$coachId'" }
        }

        Invoke-LocalSql @"
insert into public.profiles (id, tenant_id, role, status, full_name, coach_id)
values ('$userId', $tenantSql, '$($fixture.Role)', 'ACTIVE', '$($fixture.Name)', $coachSql)
on conflict (id) do update
set tenant_id = excluded.tenant_id, role = excluded.role, status = 'ACTIVE',
    full_name = excluded.full_name, coach_id = excluded.coach_id
"@ | Out-Null
        Write-Output "Ready: $($fixture.Email)"
    }
}
finally {
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    $serviceRoleKey = $null
}
