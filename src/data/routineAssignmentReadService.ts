import {
  toRoutineAssignment,
  toRoutineAssignmentItem,
} from '@/domain/routineAssignment';
import type { RoutineAssignment, RoutineAssignmentDay } from '@/domain/routineAssignment';
import {
  ASSIGNMENT_COLUMNS,
  ASSIGNMENT_DAY_COLUMNS,
  ASSIGNMENT_ITEM_COLUMNS,
  requireRoutineClient,
} from '@/data/routineAssignmentData';

interface AssignmentItemRow {
  assignment_id: string;
  cycle_day_id: string;
}

interface AssignmentDayRow {
  id: string;
  assignment_id: string;
  position: number;
  title: string;
}

export async function hydrateAssignments(rows: unknown[]): Promise<RoutineAssignment[]> {
  if (rows.length === 0) return [];
  const client = requireRoutineClient();
  const ids = rows.map((value) => {
    if (!value || typeof value !== 'object' || typeof (value as Record<string, unknown>).id !== 'string') {
      throw new Error('La asignación de rutina recibida no es válida.');
    }
    return (value as Record<string, string>).id;
  });

  const [{ data: dayRows, error: dayError }, { data: itemRows, error: itemError }] = await Promise.all([
    client
      .from('routine_assignment_days')
      .select(ASSIGNMENT_DAY_COLUMNS)
      .in('assignment_id', ids)
      .order('position'),
    client
      .from('routine_assignment_items')
      .select(ASSIGNMENT_ITEM_COLUMNS)
      .in('assignment_id', ids)
      .order('position'),
  ]);

  if (dayError || itemError) throw new Error('No se pudieron cargar los ejercicios programados.');

  const daysByAssignment = new Map<string, RoutineAssignmentDay[]>();
  const dayPositionById = new Map<string, number>();
  for (const row of dayRows ?? []) {
    const day = row as unknown as AssignmentDayRow;
    dayPositionById.set(day.id, day.position);
    const assignmentDays = daysByAssignment.get(day.assignment_id) ?? [];
    assignmentDays.push({ id: day.id, position: day.position, title: day.title, items: [] });
    daysByAssignment.set(day.assignment_id, assignmentDays);
  }

  for (const row of itemRows ?? []) {
    const itemRow = row as unknown as AssignmentItemRow;
    const assignmentDays = daysByAssignment.get(itemRow.assignment_id) ?? [];
    const day = assignmentDays.find(({ id }) => id === itemRow.cycle_day_id);
    if (!day) throw new Error('El ejercicio apunta a un día de programa inexistente.');
    day.items.push(toRoutineAssignmentItem({
      ...(row as unknown as Record<string, unknown>),
      cycle_day_position: dayPositionById.get(itemRow.cycle_day_id),
    }));
  }

  return rows.map((row) => {
    const id = (row as Record<string, string>).id;
    return toRoutineAssignment(row, daysByAssignment.get(id) ?? []);
  });
}

export const routineAssignmentReadService = {
  async listForCoach(tenantId: string, coachId: string, scheduledFor: string): Promise<RoutineAssignment[]> {
    const { data, error } = await requireRoutineClient()
      .from('routine_assignments')
      .select(ASSIGNMENT_COLUMNS)
      .eq('tenant_id', tenantId)
      .eq('coach_id', coachId)
      .or(`and(program_mode.eq.SINGLE_DAY,scheduled_for.eq.${scheduledFor}),program_mode.eq.CYCLE`)
      .order('created_at');

    if (error) throw new Error('No se pudieron cargar las rutinas de esta fecha.');
    return hydrateAssignments(data ?? []);
  },

  async getForStudent(studentId: string, tenantId: string, scheduledFor: string): Promise<RoutineAssignment[]> {
    const client = requireRoutineClient();
    const { error: closeError } = await client.rpc('close_expired_routine_executions');
    if (closeError) throw new Error('No se pudo cerrar el entrenamiento del día anterior.');

    const { data, error } = await client
      .from('routine_assignments')
      .select(ASSIGNMENT_COLUMNS)
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId)
      .eq('status', 'PUBLISHED')
      .or(`and(program_mode.eq.SINGLE_DAY,scheduled_for.eq.${scheduledFor}),program_mode.eq.CYCLE`)
      .order('created_at');

    if (error) throw new Error('No se pudo cargar la rutina de esta fecha.');
    return hydrateAssignments(data ?? []);
  },
};
