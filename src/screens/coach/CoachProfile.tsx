import { LogOut, Heart, Users } from 'lucide-react';
import Header from '@/components/Header';
import { useTenantContext } from '@/app/tenant/tenantContext';
import type { Profile } from '@/domain/profile';
import { useCoachMembers } from '@/app/useCoachMembers';
import { useCoachGymBranding } from '@/app/useCoachGymBranding';
import { useCoachWhatsappSettings } from '@/app/useCoachWhatsappSettings';
import CoachProfileIdentity from '@/screens/coach/profile/CoachProfileIdentity';
import CoachWhatsappSettings from '@/screens/coach/profile/CoachWhatsappSettings';
import CoachBrandingSettings from '@/screens/coach/profile/CoachBrandingSettings';

interface CoachProfileProps {
  profile: Profile;
  onLogout: () => void;
}

export default function CoachProfile({ profile, onLogout }: CoachProfileProps) {
  const { state } = useCoachMembers(profile.id);
  const { state: tenantState, refresh: refreshTenant } = useTenantContext();
  const tenant = tenantState.status === 'tenant' ? tenantState.tenant : null;
  const whatsapp = useCoachWhatsappSettings(profile.id, profile.tenant_id);
  const gym = useCoachGymBranding(tenant, profile.tenant_id, refreshTenant);

  return (
    <div className="space-y-5">
      <Header title="Mi Perfil" showBell={false} showLogo={false} />

      {/* Profile Card */}
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 rounded-3xl p-5">
        <CoachProfileIdentity
          gymName={tenant?.name ?? 'Perfil del gimnasio'}
          logoUrl={gym.logoUrl}
          name={profile.full_name}
          onUploadLogo={gym.uploadLogo}
        />

        <CoachWhatsappSettings
          tenantId={profile.tenant_id ?? ''}
          number={whatsapp.number}
          savedNumber={whatsapp.savedNumber}
          legacyNumber={whatsapp.legacyNumber}
          loadingNumber={whatsapp.loadingNumber}
          savingNumber={whatsapp.savingNumber}
          numberFeedback={whatsapp.numberFeedback}
          avatarPath={whatsapp.avatarPath}
          avatarUrl={whatsapp.avatarUrl}
          avatarLoading={whatsapp.avatarLoading}
          avatarRemoving={whatsapp.avatarRemoving}
          avatarError={whatsapp.avatarError}
          onNumberChange={whatsapp.changeNumber}
          onSaveNumber={(remove) => void whatsapp.saveNumber(remove)}
          onUploadAvatar={whatsapp.uploadAvatar}
          onRemoveAvatar={() => void whatsapp.removeAvatar()}
        />

        <CoachBrandingSettings
          description={gym.description}
          descriptionLength={gym.description.length}
          descriptionFeedback={gym.descriptionFeedback}
          savingDescription={gym.savingDescription}
          branding={gym.branding}
          brandingValid={gym.brandingValid}
          savingBranding={gym.savingBranding}
          brandingFeedback={gym.brandingFeedback}
          onDescriptionChange={gym.changeDescription}
          onSaveDescription={() => void gym.saveDescription()}
          onBrandingChange={gym.changeBranding}
          onSaveBranding={() => void gym.saveBranding()}
        />

        <div className="flex items-center gap-3 border-t border-zinc-800 pt-4">
          <Users size={17} className="text-brand-400" />
          <div>
            <p className="text-sm font-bold text-white">
              {state.status === 'loaded' ? state.members.length : state.status === 'loading' ? '…' : '—'}
            </p>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wide">Alumnas invitadas</p>
          </div>
        </div>
      </div>

      {/* Logout */}
      <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 p-3.5 bg-zinc-900 border border-zinc-800 rounded-2xl text-brand-400 hover:bg-brand-950/30 transition-colors text-sm font-semibold">
        <LogOut size={16} />
        Cerrar Sesión
      </button>

      <p className="text-center text-[10px] text-zinc-700 flex items-center justify-center gap-1 pb-2">
        AGS Glutehouse v1.0 • Hecho con <Heart size={10} className="text-brand-700" />
      </p>
    </div>
  );
}
