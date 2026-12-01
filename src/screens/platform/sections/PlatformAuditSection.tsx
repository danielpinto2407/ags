import { ClipboardList } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import FeedbackMessage from '@/components/FeedbackMessage';
import AppInput from '@/components/AppInput';
import AppSelect from '@/components/AppSelect';
import type { PlatformAuditEvent } from '@/data/platformEquipmentRepository';

interface PlatformAuditSectionProps {
  events: PlatformAuditEvent[];
  loading: boolean;
  error: string | null;
  onReload: () => void;
  tenants: Array<{ id: string; name: string }>;
  filters: { tenantId: string; action: string; requestId: string };
  onFiltersChange: (filters: { tenantId: string; action: string; requestId: string }) => void;
}

const ACTION_LABELS: Record<PlatformAuditEvent['action'], string> = {
  coach_invitation_provisioned: 'Invitación creada',
  coach_invitation_provision_failed: 'Creación de invitación fallida',
  coach_invitation_resend_failed: 'Reenvío fallido',
  coach_invitation_resend_succeeded: 'Invitación reenviada',
  coach_invitation_cancel_failed: 'Cancelación fallida',
  coach_invitation_cancel_succeeded: 'Invitación cancelada',
  coach_invitation_accepted: 'Invitación de coach aceptada',
  coach_invitation_accept_failed: 'Aceptación de coach fallida',
  personalized_invitation_accepted: 'Invitación de miembro aceptada',
  personalized_invitation_accept_failed: 'Aceptación de miembro fallida',
  coach_status_updated: 'Estado de coach actualizado',
  coach_status_update_failed: 'Cambio de estado fallido',
  platform_invitation_expired: 'Invitación vencida',
};

export default function PlatformAuditSection({
  events = [],
  loading = false,
  error = null,
  onReload,
  tenants = [],
  filters = { tenantId: '', action: '', requestId: '' },
  onFiltersChange = () => undefined,
}: PlatformAuditSectionProps) {
  return (
    <section className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-white">Auditoría operativa</h2>
          <p className="mt-1 text-xs text-zinc-500">Últimas acciones administrativas</p>
        </div>
        <button
          className="min-h-9 rounded-lg border border-zinc-700 px-3 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
          disabled={loading}
          onClick={onReload}
          type="button"
        >
          Actualizar
        </button>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <label className="text-xs text-zinc-400">Gimnasio
          <AppSelect className="mt-1 w-full px-3 py-2" value={filters.tenantId} onChange={(event) => onFiltersChange({ ...filters, tenantId: event.target.value })}>
            <option value="">Todos</option>
            {tenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.name}</option>)}
          </AppSelect>
        </label>
        <label className="text-xs text-zinc-400">Acción
          <AppSelect className="mt-1 w-full px-3 py-2" value={filters.action} onChange={(event) => onFiltersChange({ ...filters, action: event.target.value })}>
            <option value="">Todas</option>
            {Object.entries(ACTION_LABELS).map(([action, label]) => <option key={action} value={action}>{label}</option>)}
          </AppSelect>
        </label>
        <label className="text-xs text-zinc-400">Correlación
          <AppInput className="mt-1 w-full px-3 py-2" placeholder="Request ID" value={filters.requestId} onChange={(event) => onFiltersChange({ ...filters, requestId: event.target.value })} />
        </label>
      </div>

      {error && <FeedbackMessage kind="error" message={error} className="mt-3" />}

      {events.length === 0 && !loading ? (
        <EmptyState icon={ClipboardList} title="No hay eventos registrados" compact />
      ) : (
        <div className="mt-3 space-y-2">
          {events.map((event) => (
            <article className="rounded-lg border border-zinc-800 bg-zinc-950 p-3" key={event.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">{ACTION_LABELS[event.action]}</p>
                  <p className="mt-1 text-xs text-zinc-500">{event.tenantName ?? 'Sistema'} · {event.actorName ?? 'Sistema'}</p>
                  <p className="mt-1 text-[10px] text-zinc-600">{event.targetType}{event.targetId ? ` · ${event.targetId.slice(0, 8)}` : ''}{event.requestId ? ` · ${event.requestId.slice(0, 12)}` : ''}</p>
                </div>
                <time className="shrink-0 text-[10px] text-zinc-500" dateTime={event.createdAt}>
                  {new Intl.DateTimeFormat('es-CO', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Bogota' }).format(new Date(event.createdAt))}
                </time>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
