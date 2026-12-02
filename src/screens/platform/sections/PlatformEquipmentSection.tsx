import { Dumbbell, Plus, RefreshCw, Save } from 'lucide-react';
import type { FormEvent } from 'react';
import EmptyState from '@/components/EmptyState';
import FeedbackMessage from '@/components/FeedbackMessage';
import LoadingState from '@/components/LoadingState';
import StatusToggle from '@/components/StatusToggle';
import type { PlatformTenant, TenantEquipmentOption } from '@/domain/platform';

interface PlatformEquipmentSectionProps {
  tenants: PlatformTenant[];
  selectedTenantId: string;
  selectedTenant: PlatformTenant | null;
  options: TenantEquipmentOption[];
  draftNames: Record<string, string>;
  newName: string;
  loading: boolean;
  savingId: string | null;
  error: string | null;
  notice: string | null;
  onSelectedTenantChange: (tenantId: string) => void;
  onNewNameChange: (value: string) => void;
  onDraftNameChange: (optionId: string, value: string) => void;
  onCreate: (event: FormEvent<HTMLFormElement>) => void;
  onReload: () => void;
  onRename: (option: TenantEquipmentOption) => void;
  onArchive: (option: TenantEquipmentOption, active: boolean) => Promise<void>;
}

export default function PlatformEquipmentSection({
  tenants,
  selectedTenantId,
  selectedTenant,
  options,
  draftNames,
  newName,
  loading,
  savingId,
  error,
  notice,
  onSelectedTenantChange,
  onNewNameChange,
  onDraftNameChange,
  onCreate,
  onReload,
  onRename,
  onArchive,
}: PlatformEquipmentSectionProps) {
  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[220px_1fr]">
      <aside className="rounded-xl border border-zinc-800 bg-zinc-900 p-2">
        {tenants.map((tenant) => (
          <button
            className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left ${selectedTenantId === tenant.id ? 'bg-brand-950/50 text-brand-200' : 'text-zinc-300 hover:bg-zinc-800'}`}
            key={tenant.id}
            onClick={() => onSelectedTenantChange(tenant.id)}
            type="button"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{tenant.name}</span>
              <span className="block truncate text-[10px] text-zinc-500">{tenant.subdomain}</span>
            </span>
          </button>
        ))}
      </aside>

      <section className="min-w-0">
        {selectedTenant && (
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Gimnasio seleccionado</p>
              <h2 className="mt-1 text-base font-bold text-white">{selectedTenant.name}</h2>
            </div>
            <button aria-label="Recargar equipos" className="grid h-9 w-9 place-items-center rounded-lg border border-zinc-800 text-zinc-400 hover:bg-zinc-900" onClick={onReload} type="button">
              <RefreshCw size={15} />
            </button>
          </div>
        )}

        {error && <FeedbackMessage kind="error" message={error} className="mb-3" />}
        {notice && <FeedbackMessage kind="info" message={notice} className="mb-3" />}

        <form className="mb-3 flex gap-2" onSubmit={onCreate}>
          <input
            aria-label="Nombre del equipo"
            className="min-w-0 flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500 focus:outline-none"
            maxLength={80}
            onChange={(event) => onNewNameChange(event.target.value)}
            placeholder="Ej: Prensa de piernas"
            value={newName}
          />
          <button aria-label="Agregar equipo" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand-500 text-white hover:bg-brand-action-hover disabled:opacity-50" disabled={!selectedTenantId || !newName.trim() || savingId === 'new'} type="submit">
            <Plus size={17} />
          </button>
        </form>

        {loading ? (
          <LoadingState compact message="Cargando equipos…" />
        ) : (
          <div className="space-y-2">
            {options.map((option) => (
              <article className={`flex items-center gap-2 rounded-xl border p-3 ${option.archivedAt ? 'border-zinc-800 bg-zinc-900/50 opacity-70' : 'border-brand-800/50 bg-brand-950/20'}`} key={option.id}>
                <Dumbbell aria-hidden="true" className="shrink-0 text-brand-300" size={16} />
                <input
                  aria-label={`Nombre de ${option.name}`}
                  className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
                  maxLength={80}
                  onChange={(event) => onDraftNameChange(option.id, event.target.value)}
                  value={draftNames[option.id] ?? option.name}
                />
                <button aria-label={`Guardar ${option.name}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-zinc-800 text-brand-300 hover:bg-brand-950/40 disabled:opacity-50" disabled={savingId === option.id || draftNames[option.id] === option.name} onClick={() => onRename(option)} type="button">
                  <Save size={14} />
                </button>
                {option.equipmentCode && (
                  <span className="shrink-0 rounded-full border border-sky-800/60 px-2 py-0.5 text-[11px] font-semibold text-sky-300" title="Equipo usado por el catálogo general. Puedes renombrarlo sin afectar los ejercicios.">
                    Catálogo
                  </span>
                )}
                <StatusToggle
                  itemName={option.name}
                  active={!option.archivedAt}
                  activeLabel="Activo"
                  inactiveLabel="Archivado"
                  confirmActiveTitle="Archivar equipo"
                  confirmInactiveTitle="Restaurar equipo"
                  onChange={(active) => onArchive(option, active)}
                />
              </article>
            ))}
            {options.length === 0 && <EmptyState icon={Dumbbell} title="Este gimnasio no tiene opciones configuradas" compact />}
          </div>
        )}
      </section>
    </div>
  );
}
