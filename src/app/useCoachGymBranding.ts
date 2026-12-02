import { useEffect, useState } from 'react';
import { profileRepository } from '@/data/profileRepository';
import {
  isCoachBrandingValid,
  toCoachBranding,
  withBrandingValue,
  type CoachBranding,
} from '@/domain/coachBranding';
import type { Tenant } from '@/domain/tenant';
import type { SettingsFeedback } from '@/app/useCoachWhatsappSettings';

export function useCoachGymBranding(
  tenant: Tenant | null,
  tenantId: string | null,
  refreshTenant: () => Promise<void>
) {
  const [logoUrl, setLogoUrl] = useState<string | null>(tenant?.theme.logoUrl ?? null);
  const [description, setDescription] = useState(tenant?.description ?? '');
  const [savingDescription, setSavingDescription] = useState(false);
  const [descriptionFeedback, setDescriptionFeedback] = useState<SettingsFeedback>(null);
  const [branding, setBranding] = useState<CoachBranding>(() => toCoachBranding(tenant?.theme));
  const [savingBranding, setSavingBranding] = useState(false);
  const [brandingFeedback, setBrandingFeedback] = useState<SettingsFeedback>(null);

  useEffect(() => {
    setLogoUrl(tenant?.theme.logoUrl ?? null);
  }, [tenant?.theme.logoUrl]);

  useEffect(() => {
    setDescription(tenant?.description ?? '');
  }, [tenant?.description]);

  useEffect(() => {
    if (tenant) setBranding(toCoachBranding(tenant.theme));
  }, [tenant]);

  const uploadLogo = async (file: File) => {
    if (!tenantId) throw new Error('No se encontró el gimnasio de esta cuenta.');
    const nextLogoUrl = await profileRepository.uploadGymLogo(file, tenantId, logoUrl);
    setLogoUrl(nextLogoUrl);
    await refreshTenant();
    return nextLogoUrl;
  };

  const changeDescription = (value: string) => {
    setDescription(value);
    setDescriptionFeedback(null);
  };

  const saveDescription = async () => {
    setSavingDescription(true);
    setDescriptionFeedback(null);
    try {
      const savedDescription = await profileRepository.setTenantDescription(description);
      setDescription(savedDescription);
      setDescriptionFeedback({ type: 'success', message: 'Descripción guardada.' });
    } catch (error) {
      setDescriptionFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo guardar la descripción.',
      });
    } finally {
      setSavingDescription(false);
    }
  };

  const changeBranding = (key: keyof CoachBranding, value: string) => {
    setBranding((current) => withBrandingValue(current, key, value));
    setBrandingFeedback(null);
  };

  const saveBranding = async () => {
    setSavingBranding(true);
    setBrandingFeedback(null);
    try {
      await profileRepository.setTenantBranding(branding);
      setBrandingFeedback({ type: 'success', message: 'Paleta guardada.' });
    } catch (error) {
      setBrandingFeedback({ type: 'error', message: error instanceof Error ? error.message : 'No se pudo guardar la paleta.' });
    } finally {
      setSavingBranding(false);
    }
  };

  return {
    logoUrl,
    uploadLogo,
    description,
    descriptionFeedback,
    savingDescription,
    changeDescription,
    saveDescription,
    branding,
    brandingValid: isCoachBrandingValid(branding),
    brandingFeedback,
    savingBranding,
    changeBranding,
    saveBranding,
  };
}
