import { Building2, ClipboardList, Dumbbell, LogOut, UserPlus } from 'lucide-react';
import type { PlatformSection } from '@/app/platform/usePlatformStatus';

const SECTIONS = [
  ['tenants', 'Gimnasios', Building2],
  ['equipment', 'Equipos', Dumbbell],
  ['coaches', 'Coaches', UserPlus],
  ['audit', 'Auditoría', ClipboardList],
] as const;

interface PlatformAdminHeaderProps {
  fullName: string;
  onLogout: () => void;
}

export function PlatformAdminHeader({ fullName, onLogout }: PlatformAdminHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-zinc-800 pb-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-300">Panel de plataforma</p>
        <h1 className="mt-1 text-xl font-bold text-white">Equipos por gimnasio</h1>
        <p className="mt-1 text-xs text-zinc-400">{fullName}</p>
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
  );
}

interface PlatformSectionNavProps {
  activeSection: PlatformSection;
  onSectionChange: (section: PlatformSection) => void;
}

export function PlatformSectionNav({ activeSection, onSectionChange }: PlatformSectionNavProps) {
  return (
    <nav className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-1 sm:grid-cols-4" aria-label="Gestión de plataforma">
      {SECTIONS.map(([section, label, Icon]) => (
        <button
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold ${activeSection === section ? 'bg-brand-600 text-white' : 'text-zinc-400 hover:bg-zinc-900'}`}
          key={section}
          onClick={() => onSectionChange(section)}
          type="button"
        >
          <Icon aria-hidden="true" size={14} /> {label}
        </button>
      ))}
    </nav>
  );
}
