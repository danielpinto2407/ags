import { lazy, type ReactElement } from 'react';
import type { AppNavigation } from './useAppNavigation';
import type { Profile } from '@/domain/profile';
import ScreenBoundary from '@/components/ScreenBoundary';
import { hasRoleCapability } from '@/domain/authorization';

const StudentHome = lazy(() => import('@/screens/student/StudentHome'));
const StudentRoutines = lazy(() => import('@/screens/student/StudentRoutines'));
const StudentProgress = lazy(() => import('@/screens/student/StudentProgress'));
const StudentProfile = lazy(() => import('@/screens/student/StudentProfile'));
const StudentTrainingScreen = lazy(() => import('@/screens/student/StudentTrainingScreen'));
const CoachDashboard = lazy(() => import('@/screens/coach/CoachDashboard'));
const CoachStudents = lazy(() => import('@/screens/coach/CoachStudents'));
const StudentDetail = lazy(() => import('@/screens/coach/StudentDetail'));
const CoachProgramRoutine = lazy(() => import('@/screens/coach/CoachProgramRoutine'));
const CoachExerciseLibrary = lazy(() => import('@/screens/coach/CoachExerciseLibrary'));
const CoachProfile = lazy(() => import('@/screens/coach/CoachProfile'));

interface ScreenRendererProps {
  navigation: AppNavigation;
  profile: Profile;
  onLogout: () => void;
}

function renderScreen({ navigation, profile, onLogout }: ScreenRendererProps): ReactElement | null {
  const { role, screen, selectedMember, selectedRoutine, handleNavigate, handleOpenTraining, handleTrainingBack, handleStudentSelect, handleStudentBack } = navigation;

  if (!role) return null;

  if (role === 'student' && hasRoleCapability(profile.role, 'view_assigned_routines')) {
    switch (screen) {
      case 'home':
        return <StudentHome profile={profile} onNavigate={handleNavigate} />;
      case 'routines':
        return <StudentRoutines profile={profile} initialDate={selectedRoutine?.executionDate} onStartTraining={handleOpenTraining} />;
      case 'training':
        return selectedRoutine
          ? <StudentTrainingScreen profile={profile} target={selectedRoutine} onBack={handleTrainingBack} />
          : <StudentRoutines profile={profile} onStartTraining={handleOpenTraining} />;
      case 'progress':
        return <StudentProgress profile={profile} onNavigate={handleNavigate} />;
      case 'profile':
        return <StudentProfile profile={profile} onLogout={onLogout} />;
      default:
        return <StudentHome profile={profile} onNavigate={handleNavigate} />;
    }
  }

  switch (screen) {
    case 'home':
      return <CoachDashboard profile={profile} onNavigate={handleNavigate} onStudentSelect={handleStudentSelect} />;
    case 'students':
      return <CoachStudents coachId={profile.id} onStudentSelect={handleStudentSelect} />;
    case 'studentDetail':
      return selectedMember ? (
        <StudentDetail member={selectedMember} coachId={profile.id} tenantId={profile.tenant_id} onBack={handleStudentBack} />
      ) : (
        <CoachStudents coachId={profile.id} onStudentSelect={handleStudentSelect} />
      );
    case 'programRoutine':
      return <CoachProgramRoutine profile={profile} />;
    case 'exerciseLibrary':
      return <CoachExerciseLibrary profile={profile} />;
    case 'profile':
      return <CoachProfile profile={profile} onLogout={onLogout} />;
    default:
      return <CoachDashboard profile={profile} onNavigate={handleNavigate} onStudentSelect={handleStudentSelect} />;
  }
}

export default function ScreenRenderer(props: ScreenRendererProps) {
  const { role, screen } = props.navigation;
  // The key resets the error boundary when the user navigates away from a screen that failed to load.
  return <ScreenBoundary key={`${role}:${screen}`}>{renderScreen(props)}</ScreenBoundary>;
}
