import { Mail, RefreshCw, UserPlus } from 'lucide-react';
import type { FormEvent } from 'react';
import AppInput from '@/components/AppInput';
import AppSelect from '@/components/AppSelect';
import EmptyState from '@/components/EmptyState';
import FeedbackMessage from '@/components/FeedbackMessage';
import StatusToggle from '@/components/StatusToggle';
import type { CoachInvitation, CoachProfile, PlatformTenant } from '@/data/platformEquipmentRepository';

interface PlatformCoachesSectionProps {
  tenants: PlatformTenant[];
  selectedTenantId: string;
  coachDraft: { fullName: string; email: string };
  coachProfiles: CoachProfile[];
  latestInvitations: CoachInvitation[];
  savingId: string | null;
  error: string | null;
  notice: string | null;
  onSelectedTenantChange: (tenantId: string) => void;
  onCoachDraftChange: (key: 'fullName' | 'email', value: string) => void;
  onProvision: (event: FormEvent<HTMLFormElement>) => void;
  onResend: (invitationId: string) => void;
  onCancel: (invitationId: string) => void;
  onCoachStatusChange: (coachId: string, active: boolean) => Promise<void>;
}

const INVITATION_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendiente',
  ACCEPTED: 'Aceptada',
  CANCELLED: 'Cancelada',
  EXPIRED: 'Vencida',
  FAILED: 'Fallida',
};

export default function PlatformCoachesSection({
  tenants,
  selectedTenantId,
  coachDraft,
  coachProfiles,
  latestInvitations,
  savingId,
  error,
  notice,
  onSelectedTenantChange,
  onCoachDraftChange,
  onProvision,
  onResend,
  onCancel,
  onCoachStatusChange,
}: PlatformCoachesSectionProps) {
  return (
    <section className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <h2 className="text-sm font-bold text-white">Invitar coach administrador</h2>
      {error && <FeedbackMessage kind="error" message={error} className="mt-3" />}
      {notice && <FeedbackMessage kind="info" message={notice} className="mt-3" />}
      <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={onProvision}>
        <label className="text-xs font-semibold text-zinc-400">
          Gimnasio
          <AppSelect className="mt-1.5 w-full px-3 py-2.5" value={selectedTenantId} onChange={(event) => onSelectedTenantChange(event.target.value)}>
            <option value="">Selecciona un gimnasio</option>
            {tenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.name}</option>)}
          </AppSelect>
        </label>
        <AppInput aria-label="Nombre del coach" className="mt-0 px-3 py-2.5 sm:mt-[18px]" placeholder="Nombre completo" value={coachDraft.fullName} onChange={(event) => onCoachDraftChange('fullName', event.target.value)} />
        <AppInput aria-label="Correo del coach" className="px-3 py-2.5 sm:col-span-2" type="email" placeholder="correo@ejemplo.com" value={coachDraft.email} onChange={(event) => onCoachDraftChange('email', event.target.value)} />
        <button
          className="min-h-11 rounded-xl bg-brand-500 px-4 text-sm font-bold text-white hover:bg-brand-action-hover disabled:opacity-50 sm:col-span-2"
          disabled={!selectedTenantId || savingId === 'coach' || coachDraft.fullName.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(coachDraft.email)}
          type="submit"
        >
          <UserPlus className="mr-2 inline" size={16} />Enviar invitación
        </button>
      </form>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
          <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-400">Invitaciones</h3>
          {latestInvitations.length === 0 ? (
            <EmptyState icon={Mail} title="No hay invitaciones registradas" compact />
          ) : (
            <div className="mt-3 space-y-2">
              {latestInvitations.map((invitation) => (
                <div className="rounded-lg border border-zinc-800 p-3" key={invitation.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{invitation.email}</p>
                      <p className="mt-1 text-[10px] text-zinc-500">{INVITATION_STATUS_LABELS[invitation.status] ?? invitation.status} · {invitation.resendCount} reenvío(s)</p>
                    </div>
                    {['PENDING', 'EXPIRED', 'CANCELLED', 'FAILED'].includes(invitation.status) && (
                      <div className="flex shrink-0 gap-1">
                        <button className="rounded-lg border border-zinc-700 px-2 py-1 text-[11px] text-zinc-300 hover:bg-zinc-800 disabled:opacity-50" disabled={savingId !== null} onClick={() => onResend(invitation.id)} type="button">
                          <RefreshCw className="mr-1 inline" size={11} />{invitation.status === 'PENDING' ? 'Reenviar' : 'Invitar nuevamente'}
                        </button>
                        {invitation.status === 'PENDING' && (
                          <button className="rounded-lg border border-rose-900/70 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-950/30 disabled:opacity-50" disabled={savingId !== null} onClick={() => onCancel(invitation.id)} type="button">Cancelar</button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
          <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-400">Coaches</h3>
          {coachProfiles.length === 0 ? (
            <EmptyState icon={UserPlus} title="No hay coaches registrados" compact />
          ) : (
            <div className="mt-3 space-y-2">
              {coachProfiles.map((coach) => (
                <div className="flex items-center justify-between rounded-lg border border-zinc-800 p-3" key={coach.id}>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{coach.fullName}</p>
                    <span className={`mt-1 block text-[10px] font-bold ${coach.status === 'ACTIVE' ? 'text-emerald-300' : 'text-rose-300'}`}>{coach.status === 'ACTIVE' ? 'Activo' : 'Suspendido'}</span>
                  </div>
                  <StatusToggle
                    itemName={coach.fullName}
                    active={coach.status === 'ACTIVE'}
                    activeLabel="Activo"
                    inactiveLabel="Suspendido"
                    confirmActiveTitle="Desactivar coach"
                    confirmInactiveTitle="Reactivar coach"
                    onChange={(active) => onCoachStatusChange(coach.id, active)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
