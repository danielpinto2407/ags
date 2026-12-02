import AppInput from '@/components/AppInput';
import SelectModalField from '@/components/SelectModalField';
import {
  EXERCISE_FOCUSES,
  exerciseDifficultyLabels,
  exerciseFocusLabels,
  type ExerciseDefinitionDifficulty,
  type ExerciseFocus,
} from '@/domain/exerciseDefinition';
import type { ExerciseEquipmentOption } from '@/domain/exerciseEquipment';

interface CoachExerciseLibraryFiltersProps {
  query: string;
  focusFilter: 'ALL' | ExerciseFocus;
  equipmentFilter: string;
  equipmentOptions: ExerciseEquipmentOption[];
  difficultyFilter: 'ALL' | ExerciseDefinitionDifficulty;
  onQueryChange: (value: string) => void;
  onFocusFilterChange: (value: 'ALL' | ExerciseFocus) => void;
  onEquipmentFilterChange: (value: string) => void;
  onDifficultyFilterChange: (value: 'ALL' | ExerciseDefinitionDifficulty) => void;
}

export default function CoachExerciseLibraryFilters({
  query,
  focusFilter,
  equipmentFilter,
  equipmentOptions,
  difficultyFilter,
  onQueryChange,
  onFocusFilterChange,
  onEquipmentFilterChange,
  onDifficultyFilterChange,
}: CoachExerciseLibraryFiltersProps) {
  return (
    <>
      <AppInput
        type="search"
        placeholder="Buscar ejercicio, músculo o equipo..."
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className="rounded-2xl py-3 px-4"
      />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <label className="text-[10px] font-semibold uppercase text-zinc-500">
          Enfoque
          <SelectModalField
            ariaLabel="Filtrar por enfoque"
            className="mt-1.5"
            modalTitle="Filtrar por enfoque"
            onChange={(value) => onFocusFilterChange(value as 'ALL' | ExerciseFocus)}
            options={[{ value: 'ALL', label: 'Todos los enfoques' }, ...EXERCISE_FOCUSES.map((focus) => ({ value: focus, label: exerciseFocusLabels[focus] }))]}
            value={focusFilter}
          />
        </label>
        <label className="text-[10px] font-semibold uppercase text-zinc-500">
          Equipo
          <SelectModalField
            ariaLabel="Filtrar por equipo"
            className="mt-1.5"
            modalTitle="Filtrar por equipo"
            onChange={onEquipmentFilterChange}
            options={[{ value: 'ALL', label: 'Todos los equipos' }, ...equipmentOptions]}
            value={equipmentFilter}
          />
        </label>
        <label className="text-[10px] font-semibold uppercase text-zinc-500">
          Dificultad
          <SelectModalField
            ariaLabel="Filtrar por dificultad"
            className="mt-1.5"
            modalTitle="Filtrar por dificultad"
            onChange={(value) => onDifficultyFilterChange(value as 'ALL' | ExerciseDefinitionDifficulty)}
            options={[{ value: 'ALL', label: 'Todos los niveles' }, ...Object.entries(exerciseDifficultyLabels).map(([value, label]) => ({ value, label }))]}
            value={difficultyFilter}
          />
        </label>
      </div>
    </>
  );
}
