import { useState } from 'react';
import LoadingState from '@/components/LoadingState';
import { usePlatformAudit } from '@/app/platform/usePlatformAudit';
import { usePlatformCoaches } from '@/app/platform/usePlatformCoaches';
import { usePlatformEquipment } from '@/app/platform/usePlatformEquipment';
import { usePlatformStatus, type PlatformSection } from '@/app/platform/usePlatformStatus';
import { usePlatformTenants } from '@/app/platform/usePlatformTenants';
import type { Profile } from '@/domain/profile';
import { PlatformAdminHeader, PlatformSectionNav } from '@/screens/platform/PlatformAdminChrome';
import { PLATFORM_STYLE } from '@/screens/platform/platformTheme';
import PlatformTenantsSection from '@/screens/platform/sections/PlatformTenantsSection';
import PlatformTenantList from '@/screens/platform/sections/PlatformTenantList';
import PlatformEquipmentSection from '@/screens/platform/sections/PlatformEquipmentSection';
import PlatformCoachesSection from '@/screens/platform/sections/PlatformCoachesSection';
import PlatformAuditSection from '@/screens/platform/sections/PlatformAuditSection';

interface PlatformEquipmentAdminProps {
  profile: Profile;
  onLogout: () => void;
}

export default function PlatformEquipmentAdmin({ profile, onLogout }: PlatformEquipmentAdminProps) {
  const [activeSection, setActiveSection] = useState<PlatformSection>('tenants');
  const status = usePlatformStatus();
  const tenantsState = usePlatformTenants(status);
  const equipment = usePlatformEquipment(status, tenantsState.selectedTenantId);
  const coaches = usePlatformCoaches(status, tenantsState.selectedTenantId, activeSection === 'coaches');
  const audit = usePlatformAudit(status, activeSection === 'audit');

  const changeSection = (section: PlatformSection) => {
    setActiveSection(section);
    status.clearMessages();
  };

  return (
    <main className="platform-admin min-h-screen bg-zinc-950 px-4 py-5 text-zinc-100 sm:px-6" style={PLATFORM_STYLE}>
      <div className="mx-auto max-w-5xl">
        <PlatformAdminHeader fullName={profile.full_name} onLogout={onLogout} />
        <PlatformSectionNav activeSection={activeSection} onSectionChange={changeSection} />

        {activeSection === 'tenants' && (
          <section className="mt-4 grid gap-4 lg:grid-cols-[220px_1fr]">
            <PlatformTenantList
              onSelect={tenantsState.startEditTenant}
              selectedTenantId={tenantsState.selectedTenantId}
              tenants={tenantsState.tenants}
            />
            <PlatformTenantsSection
              editingTenantId={tenantsState.editingTenantId}
              error={status.error}
              notice={status.notice}
              onCancelEdit={tenantsState.cancelTenantEdit}
              onDraftChange={tenantsState.changeTenantDraft}
              onSubmit={(event) => void tenantsState.submitTenant(event)}
              saving={status.savingId === 'tenant'}
              tenantDraft={tenantsState.tenantDraft}
            />
          </section>
        )}

        {activeSection === 'coaches' && (
          <PlatformCoachesSection
            coachDraft={coaches.coachDraft}
            coachProfiles={coaches.coachProfiles}
            error={status.error}
            latestInvitations={coaches.latestInvitations}
            notice={status.notice}
            onCancel={(invitationId) => void coaches.cancelInvitation(invitationId)}
            onCoachDraftChange={coaches.changeCoachDraft}
            onCoachStatusChange={coaches.setCoachStatus}
            onProvision={(event) => void coaches.provisionCoach(event)}
            onResend={(invitationId) => void coaches.resendInvitation(invitationId)}
            onSelectedTenantChange={tenantsState.setSelectedTenantId}
            savingId={status.savingId}
            selectedTenantId={tenantsState.selectedTenantId}
            tenants={tenantsState.tenants}
          />
        )}

        {activeSection === 'audit' && (
          <PlatformAuditSection
            events={audit.auditEvents}
            loading={status.loading}
            error={status.error}
            onReload={() => void audit.loadPlatformAudit()}
            tenants={tenantsState.tenants}
            filters={audit.auditFilters}
            onFiltersChange={audit.setAuditFilters}
          />
        )}

        {activeSection === 'equipment' && (
          status.loading && tenantsState.tenants.length === 0 ? (
            <LoadingState message="Cargando gimnasios…" />
          ) : (
            <PlatformEquipmentSection
              draftNames={equipment.draftNames}
              error={status.error}
              loading={status.loading}
              notice={status.notice}
              newName={equipment.newName}
              onArchive={(option, active) => equipment.setArchived(option, !active)}
              onCreate={(event) => void equipment.createOption(event)}
              onDraftNameChange={equipment.changeDraftName}
              onNewNameChange={equipment.setNewName}
              onReload={() => void equipment.reloadOptions()}
              onRename={(option) => void equipment.renameOption(option)}
              onSelectedTenantChange={tenantsState.setSelectedTenantId}
              options={equipment.options}
              savingId={status.savingId}
              selectedTenant={tenantsState.selectedTenant}
              selectedTenantId={tenantsState.selectedTenantId}
              tenants={tenantsState.tenants}
            />
          )
        )}
      </div>
    </main>
  );
}
