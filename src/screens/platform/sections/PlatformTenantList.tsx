import type { PlatformTenant } from '@/data/platformEquipmentRepository';

interface PlatformTenantListProps {
  onSelect: (tenant: PlatformTenant) => void;
  selectedTenantId: string;
  tenants: PlatformTenant[];
}

export default function PlatformTenantList({ onSelect, selectedTenantId, tenants }: PlatformTenantListProps) {
  return (
    <aside className="rounded-xl border border-zinc-800 bg-zinc-900 p-2">
      {tenants.map((tenant) => (
        <button
          className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left ${selectedTenantId === tenant.id ? 'bg-brand-950/50 text-brand-200' : 'text-zinc-300 hover:bg-zinc-800'}`}
          key={tenant.id}
          onClick={() => onSelect(tenant)}
          type="button"
        >
          <span className="min-w-0"><span className="block truncate text-sm font-semibold">{tenant.name}</span><span className="block truncate text-[10px] text-zinc-500">{tenant.subdomain}</span></span>
        </button>
      ))}
    </aside>
  );
}
