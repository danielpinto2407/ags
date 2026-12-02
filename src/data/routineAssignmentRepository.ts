import type {
  RoutineAssignment,
  SaveRoutineAssignmentDraftInput,
  SaveTrainingProgramDraftInput,
} from '@/domain/routineAssignment';
import type {
  ActualExercisePerformance,
  CoachRoutineExecutionReview,
  CoachRoutineExecutionSummary,
  CycleSlotHistory,
  HistoryPage,
  StudentRoutineHistoryEntry,
  StudentRoutineExecutionSnapshot,
  WorkoutComment,
} from '@/domain/workoutExecution';
import { routineAssignmentReadService } from '@/data/routineAssignmentReadService';
import { routineAssignmentWriteService } from '@/data/routineAssignmentWriteService';
import { workoutCommentService } from '@/data/workoutCommentService';
import { workoutExecutionReadService } from '@/data/workoutExecutionReadService';
import { workoutExecutionReviewService } from '@/data/workoutExecutionReviewService';
import { workoutHistoryService } from '@/data/workoutHistoryService';
import { workoutPerformanceWriteService } from '@/data/workoutPerformanceWriteService';

// Compatibility facade: each method lives in a service focused on one responsibility.
export const routineAssignmentRepository = {
  listForCoach(tenantId: string, coachId: string, scheduledFor: string): Promise<RoutineAssignment[]> {
    return routineAssignmentReadService.listForCoach(tenantId, coachId, scheduledFor);
  },

  getForStudent(studentId: string, tenantId: string, scheduledFor: string): Promise<RoutineAssignment[]> {
    return routineAssignmentReadService.getForStudent(studentId, tenantId, scheduledFor);
  },

  getExecutionForStudent(
    studentId: string,
    tenantId: string,
    executionDate: string,
    assignments: RoutineAssignment[]
  ): Promise<StudentRoutineExecutionSnapshot | null> {
    return workoutExecutionReadService.getExecutionForStudent(studentId, tenantId, executionDate, assignments);
  },

  getExecutionDatesForStudent(
    studentId: string,
    tenantId: string,
    firstDate: string,
    lastDate: string
  ): Promise<string[]> {
    return workoutExecutionReadService.getExecutionDatesForStudent(studentId, tenantId, firstDate, lastDate);
  },

  getCycleSlotHistory(
    studentId: string,
    tenantId: string,
    assignments: RoutineAssignment[]
  ): Promise<Record<string, CycleSlotHistory>> {
    return workoutExecutionReadService.getCycleSlotHistory(studentId, tenantId, assignments);
  },

  listRecentHistory(studentId: string, tenantId: string, offset = 0): Promise<HistoryPage<StudentRoutineHistoryEntry>> {
    return workoutHistoryService.listRecentHistory(studentId, tenantId, offset);
  },

  listCoachStudentExecutionHistory(
    studentId: string,
    tenantId: string,
    coachId: string,
    offset = 0
  ): Promise<HistoryPage<CoachRoutineExecutionSummary>> {
    return workoutHistoryService.listCoachStudentExecutionHistory(studentId, tenantId, coachId, offset);
  },

  getCoachStudentExecutionReview(
    studentId: string,
    tenantId: string,
    coachId: string,
    executionId: string
  ): Promise<CoachRoutineExecutionReview | null> {
    return workoutExecutionReviewService.getCoachStudentExecutionReview(studentId, tenantId, coachId, executionId);
  },

  saveTrainingProgramDraft(input: SaveTrainingProgramDraftInput): Promise<string> {
    return routineAssignmentWriteService.saveTrainingProgramDraft(input);
  },

  saveDraft(input: SaveRoutineAssignmentDraftInput): Promise<string> {
    return routineAssignmentWriteService.saveDraft(input);
  },

  publish(assignmentId: string): Promise<void> {
    return routineAssignmentWriteService.publish(assignmentId);
  },

  listWorkoutComments(executionId: string, tenantId: string): Promise<WorkoutComment[]> {
    return workoutCommentService.list(executionId, tenantId);
  },

  createWorkoutComment(executionId: string, tenantId: string, body: string): Promise<WorkoutComment> {
    return workoutCommentService.create(executionId, tenantId, body);
  },

  savePerformance(
    assignmentId: string,
    cycleDayPosition: number,
    performance: ActualExercisePerformance,
    executionId: string | null
  ): Promise<{ executionId: string; status: string; progressPercent: number }> {
    return workoutPerformanceWriteService.savePerformance(assignmentId, cycleDayPosition, performance, executionId);
  },
};
