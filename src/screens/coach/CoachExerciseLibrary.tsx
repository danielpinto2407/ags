import { useMemo, useState } from 'react';
import { Dumbbell, Plus, RefreshCw } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import FeedbackMessage from '@/components/FeedbackMessage';
import Header from '@/components/Header';
import LoadingState from '@/components/LoadingState';
import LoadMoreFooter from '@/components/LoadMoreFooter';
import CreateExerciseModal from '@/components/CreateExerciseModal';
import CoachExerciseLibraryCard from '@/screens/coach/exercise-library/CoachExerciseLibraryCard';
import CoachExerciseLibraryFilters from '@/screens/coach/exercise-library/CoachExerciseLibraryFilters';
import { useExerciseLibrary } from '@/app/useExerciseLibrary';
import { useIncrementalList } from '@/app/useIncrementalList';
import type { Profile } from '@/domain/profile';
import { formatMuscleName } from '@/domain/exerciseDefinition';
import type { ExerciseDefinition, ExerciseDefinitionDifficulty, ExerciseDefinitionInput, ExerciseFocus } from '@/domain/exerciseDefinition';
import { canonicalEquipmentOptions, formatEquipmentLabel, toEquipmentLabelMap } from '@/domain/exerciseEquipment';

interface CoachExerciseLibraryProps {
  profile: Profile;
}

type LibrarySource = 'catalog' | 'gym';

export default function CoachExerciseLibrary({ profile }: CoachExerciseLibraryProps) {
  const tenantId = profile.tenant_id;
  const library = useExerciseLibrary(tenantId ?? '', profile.id);
  const [source, setSource] = useState<LibrarySource>('catalog');
  const [query, setQuery] = useState('');
  const [focusFilter, setFocusFilter] = useState<'ALL' | ExerciseFocus>('ALL');
  const [equipmentFilter, setEquipmentFilter] = useState('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | ExerciseDefinitionDifficulty>('ALL');
  const [editorExercise, setEditorExercise] = useState<ExerciseDefinition | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const exercises = source === 'catalog' ? library.state.catalog : library.state.tenantExercises;
  const gymEquipmentOptions = library.state.equipmentOptions;
  const equipmentOptions = gymEquipmentOptions.length > 0 ? gymEquipmentOptions : canonicalEquipmentOptions;
  const equipmentLabels = useMemo(() => toEquipmentLabelMap(equipmentOptions), [equipmentOptions]);
  const filteredExercises = useMemo(() => exercises.filter((exercise) => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const searchable = [
      exercise.name,
      ...exercise.primaryMuscles,
      ...exercise.secondaryMuscles,
      ...exercise.primaryMuscles.map(formatMuscleName),
      ...exercise.secondaryMuscles.map(formatMuscleName),
      ...exercise.equipment.map((item) => formatEquipmentLabel(item, equipmentLabels)),
      ...exercise.equipment.map((item) => formatEquipmentLabel(item)),
    ].join(' ').toLocaleLowerCase();
    return searchable.includes(normalizedQuery)
      && (focusFilter === 'ALL' || exercise.focus === focusFilter)
        && (equipmentFilter === 'ALL' || exercise.equipment.includes(equipmentFilter))
        && (difficultyFilter === 'ALL' || exercise.difficulty === difficultyFilter);
      }), [difficultyFilter, equipmentFilter, equipmentLabels, exercises, focusFilter, query]);

  const pagedExercises = useIncrementalList(filteredExercises, `${source}|${query}|${focusFilter}|${equipmentFilter}|${difficultyFilter}`);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const filtersActive = query !== '' || focusFilter !== 'ALL' || equipmentFilter !== 'ALL' || difficultyFilter !== 'ALL';

  const runAction = async (action: () => Promise<void>, successMessage: string) => {
    setActionError(null);
    setNotice(null);
    try {
      await action();
      setNotice(successMessage);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo completar la acción.');
    }
  };

  const saveExercise = async (input: ExerciseDefinitionInput) => {
    if (!tenantId) throw new Error('Esta cuenta no está vinculada a un gimnasio activo.');
    if (editorExercise) {
      await library.update(editorExercise.id, input);
    } else {
      await library.create(input);
    }
  };

  const setExerciseActive = async (exercise: ExerciseDefinition, active: boolean) => {
    await runAction(
      () => library.archive(exercise.id, !active),
      active ? 'Ejercicio activado.' : 'Ejercicio archivado. Ya no estará disponible para nuevas programaciones.'
    );
  };

  if (!tenantId) {
    return (
      <div className="space-y-4">
        <Header title="Biblioteca" subtitle="No pudimos abrir la biblioteca de tu gimnasio" />
        <p className="rounded-xl border border-rose-900/60 bg-rose-950/20 p-4 text-sm text-rose-300" role="alert">
          Vuelve a iniciar sesión para consultar los ejercicios de tu gimnasio.
        </p>
      </div>
    );
  }

  const loading = library.state.status === 'loading';
  const loadError = library.state.status === 'error' ? library.state.message : null;

  return (
    <div className="space-y-4">
      <Header
        title="Biblioteca"
        subtitle={loading ? 'Cargando ejercicios' : `${exercises.length} ${source === 'catalog' ? 'ejercicios generales' : 'ejercicios del gimnasio'}`}
      />

      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-zinc-800 bg-zinc-950 p-1">
        <button
          aria-pressed={source === 'catalog'}
          className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${source === 'catalog' ? 'bg-brand-600 text-white' : 'text-zinc-400 hover:bg-zinc-900'}`}
          onClick={() => { setSource('catalog'); setNotice(null); setActionError(null); }}
          type="button"
        >
          Catálogo general
        </button>
        <button
          aria-pressed={source === 'gym'}
          className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${source === 'gym' ? 'bg-brand-600 text-white' : 'text-zinc-400 hover:bg-zinc-900'}`}
          onClick={() => { setSource('gym'); setNotice(null); setActionError(null); }}
          type="button"
        >
          Mi gimnasio
        </button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] leading-relaxed text-zinc-500">
          {source === 'catalog'
            ? 'Ejercicios compartidos para todos los gimnasios. Puedes copiarlos para personalizarlos.'
            : 'Ejercicios propios de tu gimnasio. Solo tu equipo de coach puede editarlos.'}
        </p>
        {source === 'gym' && (
          <label className="flex shrink-0 items-center gap-1.5 text-[10px] text-zinc-500">
            <input checked={library.includeArchived} onChange={(event) => library.setIncludeArchived(event.target.checked)} type="checkbox" className="accent-brand-500" />
            Archivados
          </label>
        )}
      </div>

      <CoachExerciseLibraryFilters
        query={query}
        focusFilter={focusFilter}
        equipmentFilter={equipmentFilter}
        equipmentOptions={equipmentOptions}
        difficultyFilter={difficultyFilter}
        onQueryChange={setQuery}
        onFocusFilterChange={setFocusFilter}
        onEquipmentFilterChange={setEquipmentFilter}
        onDifficultyFilterChange={setDifficultyFilter}
      />

      {loadError && (
        <div className="flex items-center justify-between gap-3">
          <FeedbackMessage kind="error" message={loadError} />
          <button aria-label="Reintentar carga" className="rounded-lg p-2 text-rose-300 hover:bg-rose-950/50" onClick={library.reload} type="button">
            <RefreshCw size={15} />
          </button>
        </div>
      )}
      {actionError && <FeedbackMessage kind="error" message={actionError} />}
      {notice && <FeedbackMessage kind="success" message={notice} />}

      {loading && exercises.length === 0 && !loadError && (
        <LoadingState message="Cargando biblioteca…" />
      )}

      {!loading && !loadError && filteredExercises.length > 0 && (
        <>
          <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-2">
            {pagedExercises.visible.map((exercise) => (
              <CoachExerciseLibraryCard
                key={exercise.id}
                exercise={exercise}
                equipmentLabels={equipmentLabels}
                source={source}
                expanded={expandedId === exercise.id}
                loading={loading}
                onToggle={() => setExpandedId((current) => current === exercise.id ? null : exercise.id)}
                onCopy={() => void runAction(() => library.copy(exercise), 'Copia creada en Mi gimnasio.')}
                onEdit={() => { setEditorExercise(exercise); setShowCreateModal(true); }}
                onActiveChange={(active) => setExerciseActive(exercise, active)}
              />
            ))}
          </div>
          <LoadMoreFooter
            hasMore={pagedExercises.hasMore}
            onLoadMore={pagedExercises.showMore}
            summary={`Mostrando ${pagedExercises.visible.length} de ${pagedExercises.total} ejercicios${filtersActive ? ' filtrados' : ''}`}
          />
        </>
      )}

      {!loading && !loadError && filteredExercises.length === 0 && (
        <EmptyState
          icon={Dumbbell}
          title={filtersActive ? 'No hay resultados' : source === 'catalog' ? 'El catálogo está vacío' : 'Aún no hay ejercicios del gimnasio'}
          description={source === 'gym' && !query ? 'Crea un ejercicio o copia uno del catálogo general.' : 'Prueba otros filtros o términos de búsqueda.'}
        />
      )}

      {source === 'gym' && (
        <button
          onClick={() => { setEditorExercise(null); setShowCreateModal(true); }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-800 p-3.5 text-sm font-semibold text-zinc-500 transition-colors hover:border-brand-800 hover:text-brand-400"
          type="button"
        >
          <Plus size={16} /> Crear ejercicio para mi gimnasio
        </button>
      )}

      {showCreateModal && (
        <CreateExerciseModal
          exercise={editorExercise ?? undefined}
          equipmentOptions={equipmentOptions}
          onClose={() => { setShowCreateModal(false); setEditorExercise(null); }}
          onSave={saveExercise}
        />
      )}

    </div>
  );
}
