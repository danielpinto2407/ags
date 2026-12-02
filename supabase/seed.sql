-- Local development tenant only. No auth users, profiles, or credentials are seeded.
-- Idempotent so repeated local resets keep one stable AGS tenant.

insert into public.tenants (
  id,
  name,
  subdomain,
  status,
  theme,
  features,
  max_clients
)
select
  'a0000000-0000-4000-8000-000000000001'::uuid,
  'AGS GluteHouse (Local)',
  'ags',
  'ACTIVE',
  '{
    "logoUrl": null,
    "primaryColor": "#7b2545",
    "secondaryColor": "#572239",
    "backgroundColor": "#f4eae3",
    "accentColor": "#d8bac4",
    "surfaceColor": "#fff9f6",
    "textColor": "#2b2528",
    "mutedColor": "#76696d",
    "borderColor": "#e5d8d2",
    "warmAccentColor": "#c4a47e",
    "softAccentColor": "#c4b1d2",
    "bodyFont": "DM Sans",
    "displayFont": "Fraunces"
  }'::jsonb,
  '{
    "personalizedRoutines": true,
    "workoutTimer": true,
    "loadTracking": true,
    "whatsapp": true,
    "groupClasses": false
  }'::jsonb,
  100
where not exists (
  select 1
  from public.tenants
  where subdomain = 'ags'
);

insert into public.tenants (
  id,
  name,
  subdomain,
  status,
  theme,
  features,
  max_clients
)
select
  'a0000000-0000-4000-8000-000000000002'::uuid,
  'Gym Suspendido (Local Test)',
  'pausedgym',
  'SUSPENDED',
  '{
    "logoUrl": null,
    "primaryColor": "#ff0a78",
    "secondaryColor": "#d9005d",
    "backgroundColor": "#050505",
    "accentColor": "#ff70b5",
    "surfaceColor": "#18181b",
    "textColor": "#f4f4f5",
    "mutedColor": "#a1a1aa",
    "borderColor": "#27272a",
    "warmAccentColor": "#c4a47e",
    "softAccentColor": "#c4b1d2",
    "bodyFont": "Inter",
    "displayFont": "Sora"
  }'::jsonb,
  '{
    "personalizedRoutines": true,
    "workoutTimer": true,
    "loadTracking": true,
    "whatsapp": true,
    "groupClasses": false
  }'::jsonb,
  100
where not exists (
  select 1
  from public.tenants
  where subdomain = 'pausedgym'
);

-- The shared exercise catalog is owned by migrations (070_replace_exercise_catalog.sql) so local
-- and Production stay identical; do not seed catalog rows here.
