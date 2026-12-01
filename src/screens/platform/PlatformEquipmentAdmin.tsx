import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import { Building2, ClipboardList, Dumbbell, LogOut, UserPlus } from 'lucide-react';
import LoadingState from '@/components/LoadingState';
import {
  platformEquipmentRepository,
  type PlatformTenant,
  type TenantEquipmentOption,
  type CoachProfile,
  type CoachInvitation,
  type PlatformAuditEvent,
} from '@/data/platformEquipmentRepository';
import type { Profile } from '@/domain/profile';
import { PLATFORM_TENANT_THEME } from '@/domain/tenant';
import PlatformTenantsSection from '@/screens/platform/sections/PlatformTenantsSection';
import PlatformEquipmentSection from '@/screens/platform/sections/PlatformEquipmentSection';
import PlatformCoachesSection from '@/screens/platform/sections/PlatformCoachesSection';
import PlatformAuditSection from '@/screens/platform/sections/PlatformAuditSection';

interface PlatformEquipmentAdminProps {
  profile: Profile;
  onLogout: () => void;
}

export default function PlatformEquipmentAdmin({ profile, onLogout }: PlatformEquipmentAdminProps) {
  const [tenants, setTenants] = useState<PlatformTenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [options, setOptions] = useState<TenantEquipmentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [draftNames, setDraftNames] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<'tenants' | 'equipment' | 'coaches' | 'audit'>('tenants');
  const [tenantDraft, setTenantDraft] = useState({ name: '', subdomain: '', description: '', status: 'ACTIVE' as 'ACTIVE' | 'SUSPENDED' });
  const [editingTenantId, setEditingTenantId] = useState<string | null>(null);
  const [coachDraft, setCoachDraft] = useState({ fullName: '', email: '' });
  const [coachProfiles, setCoachProfiles] = useState<CoachProfile[]>([]);
  const [coachInvitations, setCoachInvitations] = useState<CoachInvitation[]>([]);
  const [auditEvents, setAuditEvents] = useState<PlatformAuditEvent[]>([]);
  const [auditFilters, setAuditFilters] = useState({ tenantId: '', action: '', requestId: '' });

  const loadTenants = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await platformEquipmentRepository.listTenants();
      setTenants(data);
      setSelectedTenantId((current) => current || data[0]?.id || '');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los gimnasios.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadTenants(); }, []);

  const loadPlatformAudit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAuditEvents(await platformEquipmentRepository.listPlatformAuditEvents(auditFilters));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar la auditoría operativa.');
    } finally {
      setLoading(false);
    }
  }, [auditFilters]);

  useEffect(() => {
    if (activeSection === 'audit') void loadPlatformAudit();
  }, [activeSection, loadPlatformAudit]);

  useEffect(() => {
    if (activeSection !== 'coaches' || !selectedTenantId) return;
    let cancelled = false;
    setLoading(true);
    platformEquipmentRepository.listCoachInvitations(selectedTenantId)
      .then((result) => {
        if (cancelled) return;
        setCoachProfiles(result.coaches);
        setCoachInvitations(result.invitations);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el estado de los coaches.');
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [activeSection, selectedTenantId]);

  useEffect(() => {
    if (!selectedTenantId) {
      setOptions([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    platformEquipmentRepository.listOptions(selectedTenantId)
      .then((data) => {
        if (cancelled) return;
        setOptions(data);
        setDraftNames(Object.fromEntries(data.map((option) => [option.id, option.name])));
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los equipos.');
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [selectedTenantId]);

  const reloadOptions = async () => {
    if (!selectedTenantId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await platformEquipmentRepository.listOptions(selectedTenantId);
      setOptions(data);
      setDraftNames(Object.fromEntries(data.map((option) => [option.id, option.name])));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los equipos.');
    } finally {
      setLoading(false);
    }
  };

  const createOption = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingId('new');
    setError(null);
    setNotice(null);
    try {
      await platformEquipmentRepository.createOption(selectedTenantId, newName);
      setNewName('');
      setNotice('Equipo agregado.');
      await reloadOptions();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo agregar el equipo.');
    } finally {
      setSavingId(null);
    }
  };

  const renameOption = async (option: TenantEquipmentOption) => {
    setSavingId(option.id);
    setError(null);
    setNotice(null);
    try {
      await platformEquipmentRepository.renameOption(option.id, selectedTenantId, draftNames[option.id] ?? option.name);
      setNotice('Nombre actualizado.');
      await reloadOptions();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo actualizar el equipo.');
    } finally {
      setSavingId(null);
    }
  };

  const setArchived = async (option: TenantEquipmentOption, archived: boolean) => {
    setSavingId(option.id);
    setError(null);
    setNotice(null);
    try {
      await platformEquipmentRepository.setArchived(option.id, selectedTenantId, archived);
      setNotice(archived ? 'Equipo archivado.' : 'Equipo restaurado.');
      await reloadOptions();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo cambiar el estado del equipo.');
    } finally {
      setSavingId(null);
    }
  };

  const selectedTenant = tenants.find((tenant) => tenant.id === selectedTenantId) ?? null;

  const startEditTenant = (tenant: PlatformTenant) => {
    setEditingTenantId(tenant.id);
    setTenantDraft({ name: tenant.name, subdomain: tenant.subdomain, description: tenant.description, status: tenant.status });
  };

  const createOrUpdateTenant = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingId('tenant');
    setError(null);
    setNotice(null);
    try {
      if (editingTenantId) {
        await platformEquipmentRepository.updateTenant({
          id: editingTenantId,
          name: tenantDraft.name,
          subdomain: tenantDraft.subdomain,
          description: tenantDraft.description,
          status: tenantDraft.status,
        });
        setNotice('Gimnasio actualizado.');
      } else {
        await platformEquipmentRepository.createTenant({
          name: tenantDraft.name,
          subdomain: tenantDraft.subdomain,
          description: tenantDraft.description,
        });
        setNotice('Gimnasio creado.');
      }
      setEditingTenantId(null);
      setTenantDraft({ name: '', subdomain: '', description: '', status: 'ACTIVE' });
      await loadTenants();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar el gimnasio.');
    } finally {
      setSavingId(null);
    }
  };

  const provisionCoach = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedTenantId) return;
    setSavingId('coach');
    setError(null);
    setNotice(null);
    try {
      await platformEquipmentRepository.provisionCoach({
        tenantId: selectedTenantId,
        email: coachDraft.email,
        fullName: coachDraft.fullName,
      });
      setCoachDraft({ fullName: '', email: '' });
      setNotice('Coach invitado. Recibirá un correo para activar su acceso.');
      const lifecycle = await platformEquipmentRepository.listCoachInvitations(selectedTenantId);
      setCoachProfiles(lifecycle.coaches);
      setCoachInvitations(lifecycle.invitations);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo crear el coach.');
    } finally {
      setSavingId(null);
    }
  };

  const resendCoachInvitation = async (invitationId: string) => {
    setSavingId(invitationId);
    setError(null);
    setNotice(null);
    try {
      await platformEquipmentRepository.resendCoachInvitation(selectedTenantId, invitationId);
      const lifecycle = await platformEquipmentRepository.listCoachInvitations(selectedTenantId);
      setCoachProfiles(lifecycle.coaches);
      setCoachInvitations(lifecycle.invitations);
      setNotice('Invitación reenviada.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo reenviar la invitación.');
    } finally {
      setSavingId(null);
    }
  };

  const setCoachStatus = async (coachId: string, active: boolean) => {
    await platformEquipmentRepository.setCoachStatus(coachId, active);
    const lifecycle = await platformEquipmentRepository.listCoachInvitations(selectedTenantId);
    setCoachProfiles(lifecycle.coaches);
    setCoachInvitations(lifecycle.invitations);
  };

  const latestInvitationsByEmail = Array.from(
    new Map(
      [...coachInvitations]
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
        .map((invitation) => [invitation.email.toLowerCase(), invitation])
    ).values()
  );

  const cancelCoachInvitation = async (invitationId: string) => {
    setSavingId(invitationId);
    setError(null);
    setNotice(null);
    try {
      await platformEquipmentRepository.cancelCoachInvitation(selectedTenantId, invitationId);
      const lifecycle = await platformEquipmentRepository.listCoachInvitations(selectedTenantId);
      setCoachProfiles(lifecycle.coaches);
      setCoachInvitations(lifecycle.invitations);
      setNotice('Invitación cancelada.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo cancelar la invitación.');
    } finally {
      setSavingId(null);
    }
  };

  const platformStyle: CSSProperties = {
    '--tenant-primary': PLATFORM_TENANT_THEME.primaryColor,
    '--tenant-on-primary': '#FAFAFA',
    '--tenant-primary-hover': 'color-mix(in srgb, var(--tenant-primary) 82%, #000000)',
    '--tenant-primary-active': 'color-mix(in srgb, var(--tenant-primary) 72%, #000000)',
    '--tenant-on-secondary': '#FAFAFA',
    '--tenant-secondary-hover': 'color-mix(in srgb, var(--tenant-secondary) 82%, #000000)',
    '--tenant-control-hover': 'color-mix(in srgb, var(--tenant-accent) 24%, var(--tenant-surface))',
    '--tenant-background': PLATFORM_TENANT_THEME.backgroundColor,
    '--tenant-accent': PLATFORM_TENANT_THEME.accentColor,
    '--tenant-surface': PLATFORM_TENANT_THEME.surfaceColor,
    '--tenant-text': PLATFORM_TENANT_THEME.textColor,
    '--tenant-muted': PLATFORM_TENANT_THEME.mutedColor,
    '--tenant-border': PLATFORM_TENANT_THEME.borderColor,
    '--tenant-warm-accent': PLATFORM_TENANT_THEME.warmAccentColor,
    '--tenant-soft-accent': PLATFORM_TENANT_THEME.softAccentColor,
    '--tenant-body-font': `"${PLATFORM_TENANT_THEME.bodyFont}"`,
    '--tenant-display-font': `"${PLATFORM_TENANT_THEME.displayFont}"`,
  } as CSSProperties;

  return (
    <main className="platform-admin min-h-screen bg-zinc-950 px-4 py-5 text-zinc-100 sm:px-6" style={platformStyle}>
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-300">Panel de plataforma</p>
            <h1 className="mt-1 text-xl font-bold text-white">Equipos por gimnasio</h1>
            <p className="mt-1 text-xs text-zinc-400">{profile.full_name}</p>
          </div>
          <button
            aria-label="Cerrar sesión"
            className="grid h-10 w-10 place-items-center rounded-lg border border-zinc-800 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            onClick={onLogout}
            type="button"
          >
            <LogOut size={17} />
          </button>
        </header>

        <nav className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-1 sm:grid-cols-4" aria-label="Gestión de plataforma">
          {([
            ['tenants', 'Gimnasios', Building2],
            ['equipment', 'Equipos', Dumbbell],
            ['coaches', 'Coaches', UserPlus],
            ['audit', 'Auditoría', ClipboardList],
          ] as const).map(([section, label, Icon]) => (
            <button
              className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold ${activeSection === section ? 'bg-brand-600 text-white' : 'text-zinc-400 hover:bg-zinc-900'}`}
              key={section}
              onClick={() => {
                setActiveSection(section);
                setError(null);
                setNotice(null);
              }}
              type="button"
            >
              <Icon aria-hidden="true" size={14} /> {label}
            </button>
          ))}
        </nav>

        {activeSection === 'tenants' && (
          <section className="mt-4 grid gap-4 lg:grid-cols-[220px_1fr]">
            <aside className="rounded-xl border border-zinc-800 bg-zinc-900 p-2">
              {tenants.map((tenant) => (
                <button
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left ${selectedTenantId === tenant.id ? 'bg-brand-950/50 text-brand-200' : 'text-zinc-300 hover:bg-zinc-800'}`}
                  key={tenant.id}
                  onClick={() => { setSelectedTenantId(tenant.id); startEditTenant(tenant); }}
                  type="button"
                >
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{tenant.name}</span><span className="block truncate text-[10px] text-zinc-500">{tenant.subdomain}</span></span>
                </button>
              ))}
            </aside>
            <PlatformTenantsSection
              editingTenantId={editingTenantId}
              error={error}
              notice={notice}
              onCancelEdit={() => { setEditingTenantId(null); setTenantDraft({ name: '', subdomain: '', description: '', status: 'ACTIVE' }); }}
              onDraftChange={(key, value) => setTenantDraft((current) => ({
                ...current,
                [key]: key === 'subdomain'
                  ? value.toLowerCase().replace(/[^a-z0-9-]/g, '')
                  : key === 'status'
                    ? value as 'ACTIVE' | 'SUSPENDED'
                    : value,
              }))}
              onSubmit={(event) => void createOrUpdateTenant(event)}
              saving={savingId === 'tenant'}
              tenantDraft={tenantDraft}
            />
          </section>
        )}

        {activeSection === 'coaches' && (
          <PlatformCoachesSection
            coachDraft={coachDraft}
            coachProfiles={coachProfiles}
            error={error}
            latestInvitations={latestInvitationsByEmail}
            notice={notice}
            onCancel={(invitationId) => void cancelCoachInvitation(invitationId)}
            onCoachDraftChange={(key, value) => setCoachDraft((current) => ({ ...current, [key]: value }))}
            onCoachStatusChange={(coachId, active) => setCoachStatus(coachId, active)}
            onProvision={(event) => void provisionCoach(event)}
            onResend={(invitationId) => void resendCoachInvitation(invitationId)}
            onSelectedTenantChange={setSelectedTenantId}
            savingId={savingId}
            selectedTenantId={selectedTenantId}
            tenants={tenants}
          />
        )}

        {activeSection === 'audit' && (
          <PlatformAuditSection
            events={auditEvents}
            loading={loading}
            error={error}
            onReload={() => void loadPlatformAudit()}
            tenants={tenants}
            filters={auditFilters}
            onFiltersChange={setAuditFilters}
          />
        )}

        {activeSection === 'equipment' && (
          loading && tenants.length === 0 ? (
            <LoadingState message="Cargando gimnasios…" />
          ) : (
            <PlatformEquipmentSection
              draftNames={draftNames}
              error={error}
              loading={loading}
              notice={notice}
              newName={newName}
              onArchive={(option, active) => setArchived(option, !active)}
              onCreate={(event) => void createOption(event)}
              onDraftNameChange={(optionId, value) => setDraftNames((current) => ({ ...current, [optionId]: value }))}
              onNewNameChange={setNewName}
              onReload={() => void reloadOptions()}
              onRename={(option) => void renameOption(option)}
              onSelectedTenantChange={setSelectedTenantId}
              options={options}
              savingId={savingId}
              selectedTenant={selectedTenant}
              selectedTenantId={selectedTenantId}
              tenants={tenants}
            />
          )
        )}
      </div>
    </main>
  );
}
