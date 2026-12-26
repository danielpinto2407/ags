import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { describe, expect, it } from 'vitest';

function readProjectFile(path: string) {
  return readFileSync(resolve(process.cwd(), path), 'utf8');
}

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(tsx|ts)$/.test(name) ? [path] : [];
  });
}

describe('shared UI contract', () => {
  it('defines the centralized role capability and navigation policy', () => {
    const authorization = readProjectFile('src/domain/authorization.ts');
    const navigation = readProjectFile('src/app/useAppNavigation.ts');

    expect(authorization).toContain('ROLE_CAPABILITIES');
    expect(authorization).toContain('canRoleOpenScreen');
    expect(authorization).toContain('getRoleScreens');
    expect(navigation).toContain('canRoleOpenScreen');
  });

  it('accepts invitation passwords only inside the trusted functions, after the invitation is accepted', () => {
    const repository = readProjectFile('src/data/invitationRepository.ts');
    expect(repository).not.toContain('updateUser');
    expect(repository).toContain("body: { invitation_id: invitationId, full_name: fullName.trim(), whatsapp_number: whatsappNumber, password }");
    expect(repository).toContain("body: { invitation_id: invitationId, full_name: fullName.trim(), password }");

    for (const [name, rpc] of [['accept-coach-invitation', 'accept_coach_invitation'], ['accept-personalized-invitation', 'accept_personalized_invitation']]) {
      const acceptFunction = readProjectFile(`supabase/functions/${name}/index.ts`);
      expect(acceptFunction.indexOf(`rpc('${rpc}'`)).toBeGreaterThan(-1);
      expect(acceptFunction.indexOf(`rpc('${rpc}'`)).toBeLessThan(acceptFunction.indexOf('auth.admin.updateUserById'));
      expect(acceptFunction).toContain('password_update_failed');
      expect(readProjectFile('supabase/config.toml')).toContain(`[functions.${name}]`);
    }
  });

  it('supports coach invitation lifecycle states and reinvite actions', () => {
    const section = readProjectFile('src/screens/platform/sections/PlatformCoachesSection.tsx');
    const functionSource = readProjectFile('supabase/functions/platform-provision-coach/index.ts');
    expect(section).toContain('Pendiente');
    expect(section).toContain('Vencida');
    expect(section).toContain('Invitar nuevamente');
    expect(functionSource).toContain("['PENDING', 'EXPIRED', 'CANCELLED', 'FAILED']");
    expect(functionSource).toContain("status: 'PENDING'");
  });

  it('uses silent tenant refresh after profile branding updates', () => {
    const context = readProjectFile('src/app/tenant/tenantContext.ts');
    const provider = readProjectFile('src/app/tenant/TenantProvider.tsx');
    const profile = readProjectFile('src/app/useCoachGymBranding.ts');

    expect(context).toContain('refresh: () => Promise<void>');
    expect(provider).toContain('const refresh = async ()');
    expect(provider).not.toMatch(/const refresh = async[\s\S]*setState\(\{ status: 'loading' \}\)/);
    expect(profile).not.toMatch(/save(Branding|Description)[\s\S]*refreshTenant\(\)/);
    expect(profile).toContain('await refreshTenant()');
  });

  it('does not nest a form inside a ModalShell that already renders one', () => {
    const violations = sourceFiles(resolve(process.cwd(), 'src'))
      .filter((path) => {
        const source = readFileSync(path, 'utf8');
        return /<ModalShell[\s\S]*?\n\s+form\n/.test(source) && /<form[\s>]/.test(source);
      });
    expect(violations).toEqual([]);
  });

  it('does not use native confirmation dialogs', () => {
    const violations = sourceFiles(resolve(process.cwd(), 'src'))
      .filter((path) => !path.includes('sharedUiContract.test.ts'))
      .filter((path) => /window\.confirm|window\.alert|confirm\s*\(/.test(readFileSync(path, 'utf8')));
    expect(violations).toEqual([]);
  });

  it('keeps only the shared UI primitives for common states', () => {
    expect(existsSync(resolve(process.cwd(), 'src/components/CoachStatusToggle.tsx'))).toBe(false);
    expect(existsSync(resolve(process.cwd(), 'src/components/MemberStatusToggle.tsx'))).toBe(false);
    const appButton = readProjectFile('src/components/AppButton.tsx');
    const appButtonStyles = readProjectFile('src/components/appButtonStyles.ts');
    expect(appButton).toContain('variant');
    for (const source of [appButton, appButtonStyles, readProjectFile('src/components/AppIconButton.tsx'), readProjectFile('src/components/AppToggleButton.tsx'), readProjectFile('src/components/AppSurfaceButton.tsx')]) {
      expect(source).not.toMatch(/text-white|text-zinc-|bg-zinc-|border-zinc-/);
    }
    expect(appButtonStyles).toContain('app-button-primary');
    expect(appButtonStyles).toContain('app-button-secondary');
    expect(appButtonStyles).toContain('app-button-danger');
    expect(appButtonStyles).toContain('app-button-ghost');
    expect(readProjectFile('src/components/FeedbackMessage.tsx')).toContain('role');
    expect(readProjectFile('src/components/AppInput.tsx')).toContain('tenant-surface');
    expect(readProjectFile('src/components/AppTextarea.tsx')).toContain('tenant-surface');
    expect(readProjectFile('src/components/AppSelect.tsx')).toContain('tenant-surface');
    expect(existsSync(resolve(process.cwd(), 'src/components/PasswordField.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/components/SelectModalField.tsx'))).toBe(true);
  });

  it('renders every button only through the shared button primitives', () => {
    const owners = ['AppButton', 'AppIconButton', 'AppToggleButton', 'AppSurfaceButton', 'StatusToggle', 'SelectModalField'];
    const violations = sourceFiles(resolve(process.cwd(), 'src'))
      .filter((path) => /\.tsx$/.test(path) && !/\.test\.tsx$/.test(path))
      .filter((path) => !owners.some((owner) => path.replace(/\\/g, '/').endsWith(`components/${owner}.tsx`)))
      .filter((path) => /<button\b/.test(readFileSync(path, 'utf8')))
      .map((path) => path.replace(/\\/g, '/').replace(/^.*\/src\//, 'src/'));
    expect(violations).toEqual([]);
  });

  it('does not use the retired navigation button variant or the modal-close class', () => {
    const violations = sourceFiles(resolve(process.cwd(), 'src'))
      .filter((path) => !/sharedUiContract\.test\.ts$/.test(path))
      .filter((path) => /variant="navigation"|app-button-navigation|modal-close-button/.test(readFileSync(path, 'utf8')))
      .map((path) => path.replace(/\\/g, '/').replace(/^.*\/src\//, 'src/'));
    expect(violations).toEqual([]);
    expect(readProjectFile('src/index.css')).not.toMatch(/app-button-navigation|modal-close-button/);
  });

  it('splits routine writes and comments by responsibility', () => {
    expect(existsSync(resolve(process.cwd(), 'src/data/routineAssignmentWriteService.ts'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/data/workoutCommentService.ts'))).toBe(true);
    const repository = readProjectFile('src/data/routineAssignmentRepository.ts');
    expect(repository).toContain('routineAssignmentWriteService');
    expect(repository).toContain('workoutCommentService');
    for (const service of ['routineAssignmentReadService', 'workoutExecutionReadService', 'workoutHistoryService', 'workoutExecutionReviewService', 'workoutPerformanceWriteService']) {
      expect(existsSync(resolve(process.cwd(), `src/data/${service}.ts`))).toBe(true);
      expect(repository).toContain(service);
    }
    expect(repository).not.toContain('supabaseClient');
  });

  it('keeps the Supabase configuration guard in one place', () => {
    const violations = sourceFiles(resolve(process.cwd(), 'src/data'))
      .filter((path) => !/supabase[\\/]client\.ts$/.test(path) && !/\.test\.ts$/.test(path))
      .filter((path) => /if\s*\(\s*!\s*supabaseClient\s*\)/.test(readFileSync(path, 'utf8')));
    expect(violations).toEqual([]);
  });

  it('loads role screens lazily behind the shared screen boundary', () => {
    const roleScreenImport = /^import\s+\w+\s+from\s+'@\/screens\/(student|coach|platform)\//m;
    const renderer = readProjectFile('src/app/ScreenRenderer.tsx');
    const app = readProjectFile('src/App.tsx');

    expect(renderer).not.toMatch(roleScreenImport);
    expect(app).not.toMatch(roleScreenImport);
    expect(renderer).toContain("lazy(() => import('@/screens/coach/CoachProgramRoutine'))");
    expect(app).toContain("lazy(() => import('@/screens/platform/PlatformAdmin'))");
    expect(renderer).toContain('<ScreenBoundary');
    expect(app).toContain('<ScreenBoundary');
  });

  it('keeps screens free of direct data-layer imports', () => {
    const dataImport = /^import\s[^;]*from\s+'@\/data\//m;
    const violations = sourceFiles(resolve(process.cwd(), 'src/screens'))
      .filter((path) => dataImport.test(readFileSync(path, 'utf8')))
      .map((path) => path.replace(/\\/g, '/').replace(/^.*\/src\//, 'src/'));
    expect(violations).toEqual([]);
  });

  it('renders error boxes and standalone empty text only through the shared primitives', () => {
    const handWrittenError = /border-rose-900\/60 bg-rose-950\/20/;
    const handWrittenEmpty = /<p className="[^"]*border-dashed[^"]*"/;
    const violations = sourceFiles(resolve(process.cwd(), 'src'))
      .filter((path) => !/\.test\.tsx?$/.test(path) && !/components[\\/]FeedbackMessage\.tsx$/.test(path))
      .filter((path) => {
        const source = readFileSync(path, 'utf8');
        return handWrittenError.test(source) || handWrittenEmpty.test(source);
      })
      .map((path) => path.replace(/\\/g, '/').replace(/^.*\/src\//, 'src/'));
    expect(violations).toEqual([]);
  });

  it('renders text fields, selects, textareas and the load-with-unit pair only through the shared field primitives', () => {
    const sources = sourceFiles(resolve(process.cwd(), 'src'))
      .filter((path) => !/\.test\.tsx?$/.test(path))
      .map((path) => ({ file: path.replace(/\\/g, '/').replace(/^.*\/src\//, 'src/'), source: readFileSync(path, 'utf8') }));
    const outside = (primitive: string, pattern: RegExp) => sources
      .filter(({ file }) => !file.endsWith(`components/${primitive}.tsx`) && pattern.test(readFileSync(resolve(process.cwd(), file), 'utf8')))
      .map(({ file }) => file);

    expect(outside('AppSelect', /<select\b/)).toEqual([]);
    expect(outside('AppTextarea', /<textarea\b/)).toEqual([]);
    expect(outside('LoadWithUnitField', /<option value="lbs">/)).toEqual([]);
    expect(sources.filter(({ source }) => /\bfieldClass\b/.test(source)).map(({ file }) => file)).toEqual([]);
  });

  it('keeps execution status wording, progress counts and the progress bar in one place', () => {
    const duplicates = /executionStatusLabels|role="progressbar"|'Hecho'|Completada'|Incompleta'/;
    const violations = sourceFiles(resolve(process.cwd(), 'src'))
      .filter((path) => !/\.test\.tsx?$/.test(path) && !/components[\\/]ExecutionProgressBar\.tsx$/.test(path))
      .filter((path) => duplicates.test(readFileSync(path, 'utf8')))
      .map((path) => path.replace(/\\/g, '/').replace(/^.*\/src\//, 'src/'));
    expect(violations).toEqual([]);
  });

  it('does not call the retired date-bound routine RPCs', () => {
    const retired = /save_routine_assignment_draft|publish_routine_assignment|save_routine_exercise_performance(?!_v2)/;
    const violations = sourceFiles(resolve(process.cwd(), 'src'))
      .filter((path) => !/\.test\.tsx?$/.test(path))
      .filter((path) => retired.test(readFileSync(path, 'utf8')))
      .map((path) => path.replace(/\\/g, '/').replace(/^.*\/src\//, 'src/'));
    expect(violations).toEqual([]);
  });

  it('keeps every source file at or below 300 lines', () => {
    const oversized = sourceFiles(resolve(process.cwd(), 'src'))
      .filter((path) => !/\.test\.tsx?$/.test(path) && !/database\.types\.ts$/.test(path))
      .filter((path) => readFileSync(path, 'utf8').split(/\r?\n/).length > 300)
      .map((path) => path.replace(process.cwd(), ''));
    expect(oversized).toEqual([]);
  });

  it('keeps coach profile settings split by responsibility', () => {
    expect(existsSync(resolve(process.cwd(), 'src/screens/coach/profile/CoachProfileIdentity.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/screens/coach/profile/CoachWhatsappSettings.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/screens/coach/profile/CoachBrandingSettings.tsx'))).toBe(true);
  });

  it('uses shared empty and loading state components', () => {
    expect(readProjectFile('src/components/EmptyState.tsx')).toContain('role="status"');
    expect(readProjectFile('src/components/LoadingState.tsx')).toContain('role="status"');
  });

  it('splits large coach screens into responsibility components', () => {
    expect(existsSync(resolve(process.cwd(), 'src/screens/coach/profile/CoachProfileIdentity.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/screens/coach/profile/CoachWhatsappSettings.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/screens/coach/profile/CoachBrandingSettings.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/screens/coach/routine/RoutineProgramConfig.tsx'))).toBe(true);
    const routineScreen = readProjectFile('src/screens/coach/CoachProgramRoutine.tsx');
    expect(routineScreen).toContain('<RoutineProgramConfig');
  });

  it('splits large role screens into responsibility sections', () => {
    expect(existsSync(resolve(process.cwd(), 'src/screens/coach/routine/RoutineProgramConfig.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/screens/platform/sections/PlatformTenantsSection.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/screens/student/training/TrainingSetFields.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/screens/student/training/StudentTrainingHeader.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/screens/student/training/StudentTrainingExerciseCard.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/screens/coach/workout-history/CoachWorkoutHistoryEntrySummary.tsx'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/screens/coach/workout-history/CoachWorkoutHistoryComments.tsx'))).toBe(false);
    expect(existsSync(resolve(process.cwd(), 'src/components/WorkoutCommentsPanel.tsx'))).toBe(true);
    expect(readProjectFile('src/screens/coach/workout-history/CoachWorkoutHistoryDetail.tsx')).toContain('WorkoutCommentsPanel');
    expect(readProjectFile('src/screens/student/StudentProgress.tsx')).toContain('WorkoutCommentsPanel');
    expect(existsSync(resolve(process.cwd(), 'src/screens/coach/workout-history/CoachWorkoutHistoryDetail.tsx'))).toBe(true);
    expect(readProjectFile('src/screens/coach/CoachProfile.tsx').length).toBeLessThan(20000);
    expect(readProjectFile('src/screens/coach/CoachProgramRoutine.tsx')).toContain('RoutineProgramConfig');
    expect(readProjectFile('src/screens/platform/PlatformAdmin.tsx')).toContain('PlatformTenantsSection');
    expect(readProjectFile('src/screens/platform/PlatformAdmin.tsx')).toContain('PlatformEquipmentSection');
    expect(readProjectFile('src/screens/platform/PlatformAdmin.tsx')).toContain('PlatformCoachesSection');
    expect(readProjectFile('src/screens/student/StudentTrainingScreen.tsx')).toContain('StudentTrainingHeader');
    expect(readProjectFile('src/screens/student/StudentTrainingScreen.tsx')).toContain('StudentTrainingExerciseCard');
    expect(readProjectFile('src/screens/student/training/StudentTrainingExerciseCard.tsx')).toContain('TrainingSetFields');
    expect(readProjectFile('src/screens/coach/CoachStudentWorkoutHistory.tsx')).toContain('CoachWorkoutHistoryEntrySummary');
    expect(readProjectFile('src/screens/coach/CoachStudentWorkoutHistory.tsx')).toContain('CoachWorkoutHistoryDetail');
  });

  it('keeps the student WhatsApp action in the header', () => {
    const header = readProjectFile('src/components/Header.tsx');
    const training = readProjectFile('src/screens/student/StudentTrainingScreen.tsx');
    const contact = readProjectFile('src/components/StudentWhatsappContact.tsx');
    const shell = readProjectFile('src/app/AppShell.tsx');

    expect(header).toContain("hasRoleCapability(authState.profile.role, 'contact_assigned_coach')");
    expect(header).toContain('<StudentWhatsappContact />');
    expect(training).toContain('<StudentWhatsappContact />');
    expect(shell).not.toContain('<StudentWhatsappContact');
    expect(contact).toContain('variant="secondary"');
    expect(contact).not.toContain('fixed right-5');
  });

  it('uses the shared modal shell for overlay dialogs', () => {
    const modalShell = readProjectFile('src/components/ModalShell.tsx');
    const statusToggle = readProjectFile('src/components/StatusToggle.tsx');
    const confirmModal = readProjectFile('src/components/ConfirmModal.tsx');

    expect(modalShell).not.toContain('activeModalLocks');
    expect(modalShell).not.toContain('lockedScrollTop');
    expect(modalShell).toContain('touch-none');
    expect(modalShell).toContain('createPortal');
    expect(modalShell).toContain("var(--tenant-surface");
    expect(statusToggle).toContain('ConfirmModal');
    expect(confirmModal).toContain('ModalShell');
  });

  it('paginates growing lists with the shared load-more pattern', () => {
    const history = readProjectFile('src/data/workoutHistoryService.ts');
    const screens = {
      library: readProjectFile('src/screens/coach/CoachExerciseLibrary.tsx'),
      students: readProjectFile('src/screens/coach/CoachStudents.tsx'),
      studentHistory: readProjectFile('src/screens/coach/CoachStudentWorkoutHistory.tsx'),
      progress: readProjectFile('src/screens/student/StudentProgress.tsx'),
    };

    expect(history).toContain('.range(safeOffset, safeOffset + safeLimit)');
    expect(history).not.toContain('.limit(');
    for (const source of Object.values(screens)) expect(source).toContain('LoadMoreFooter');
    expect(readProjectFile('src/screens/coach/exercise-library/CoachExerciseLibraryCard.tsx')).toContain('aria-expanded={expanded}');
  });

  it('lists every reusable UI component in the component catalog', () => {
    const catalog = readProjectFile('.github/skills/ags-component-catalog/references/component-catalog.md');
    const screensRoot = resolve(process.cwd(), 'src/screens');
    const colocated = readdirSync(screensRoot)
      .map((name) => join(screensRoot, name))
      .filter((path) => statSync(path).isDirectory())
      .flatMap(sourceFiles);
    const missing = [...sourceFiles(resolve(process.cwd(), 'src/components')), ...colocated]
      .filter((path) => /\.tsx$/.test(path) && !/\.test\.tsx$/.test(path))
      .map((path) => path.replace(/\\/g, '/').replace(/^.*\/src\//, 'src/'))
      .filter((path) => !catalog.includes(`\`${path.split('/').pop()!.replace(/\.tsx$/, '')}\``));
    expect(missing).toEqual([]);
  });
});
