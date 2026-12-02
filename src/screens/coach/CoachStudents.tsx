import { useState } from 'react';
import { Search, Plus, RefreshCw, Users } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import Header from '@/components/Header';
import LoadingState from '@/components/LoadingState';
import LoadMoreFooter from '@/components/LoadMoreFooter';
import InviteMemberModal from '@/components/InviteMemberModal';
import AppInput from '@/components/AppInput';
import CoachMemberCard from '@/components/CoachMemberCard';
import { useCoachMembers } from '@/app/useCoachMembers';
import { useIncrementalList } from '@/app/useIncrementalList';
import type { CoachMember, CoachMemberStatus } from '@/domain/coachMember';

interface CoachStudentsProps {
  coachId: string;
  onStudentSelect: (member: CoachMember) => void;
}

export default function CoachStudents({ coachId, onStudentSelect }: CoachStudentsProps) {
  const { state, reload, setMemberStatus } = useCoachMembers(coachId);
  const members = state.members;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | CoachMemberStatus>('all');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const filtered = members.filter((member) => {
    const matchesQuery = member.fullName.toLocaleLowerCase().includes(query.toLocaleLowerCase());
    const matchesFilter = filter === 'all' || member.status === filter;
    return matchesQuery && matchesFilter;
  });
  const pagedMembers = useIncrementalList(filtered, `${query}|${filter}`);

  const filterTabs: { key: typeof filter; label: string; count: number }[] = [
    { key: 'all', label: 'Todas', count: members.length },
    { key: 'ACTIVE', label: 'Activas', count: members.filter((member) => member.status === 'ACTIVE').length },
    { key: 'INACTIVE', label: 'Inactivas', count: members.filter((member) => member.status === 'INACTIVE').length },
  ];

  return (
    <div className="space-y-4">
      <Header title="Mis Alumnas" subtitle={state.status === 'loading' ? 'Cargando alumnas' : `${members.length} alumnas`} />

      {state.status === 'error' && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-900/60 bg-rose-950/20 p-3" role="alert">
          <p className="text-sm text-rose-300">{state.message}</p>
          <button aria-label="Reintentar carga" className="rounded-lg p-2 text-rose-300 hover:bg-rose-950/50" onClick={reload} type="button">
            <RefreshCw size={16} />
          </button>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" />
        <AppInput
          type="text"
          placeholder="Buscar alumna..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="rounded-2xl pl-10 pr-4"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === tab.key
                ? 'bg-brand-600 text-white'
                : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Student List */}
      <div className="space-y-2">
          {state.status === 'loading' && members.length === 0 && (
            <LoadingState compact message="Cargando alumnas invitadas…" />
          )}
          {state.status === 'loaded' && members.length === 0 && (
            <EmptyState
              icon={Users}
              title="Aún no tienes alumnas"
              description="Las alumnas aparecerán aquí cuando acepten tu invitación."
            />
          )}
        {pagedMembers.visible.map((member) => (
          <CoachMemberCard key={member.id} member={member} onSelect={onStudentSelect} onStatusChange={setMemberStatus} />
        ))}
        {state.status === 'loaded' && members.length > 0 && filtered.length === 0 && (
          <EmptyState icon={Users} title="No hay resultados" description="Prueba otro nombre o cambia el filtro." />
        )}
        {filtered.length > 0 && (
          <LoadMoreFooter
            hasMore={pagedMembers.hasMore}
            onLoadMore={pagedMembers.showMore}
            summary={`Mostrando ${pagedMembers.visible.length} de ${pagedMembers.total} alumnas`}
          />
        )}
      </div>

      {/* Add Student */}
      <button
        className="w-full flex items-center justify-center gap-2 p-3.5 border-2 border-dashed border-zinc-800 rounded-2xl text-zinc-500 hover:text-brand-400 hover:border-brand-800 transition-colors text-sm font-semibold"
        onClick={() => setShowInviteModal(true)}
      >
        <Plus size={16} />
        Invitar alumna
      </button>

      {showInviteModal && (
        <InviteMemberModal
          onClose={() => {
            setShowInviteModal(false);
            reload();
          }}
        />
      )}
    </div>
  );
}
