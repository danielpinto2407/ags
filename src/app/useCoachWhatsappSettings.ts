import { useEffect, useState } from 'react';
import { profileRepository } from '@/data/profileRepository';
import { getColombianMobileNumber, toColombianWhatsappNumber } from '@/domain/profile';

export type SettingsFeedback = { type: 'error' | 'success'; message: string } | null;

export function useCoachWhatsappSettings(profileId: string, tenantId: string | null) {
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [savedWhatsappNumber, setSavedWhatsappNumber] = useState('');
  const [legacyWhatsappNumber, setLegacyWhatsappNumber] = useState<string | null>(null);
  const [loadingWhatsapp, setLoadingWhatsapp] = useState(true);
  const [savingWhatsapp, setSavingWhatsapp] = useState(false);
  const [whatsappFeedback, setWhatsappFeedback] = useState<SettingsFeedback>(null);
  const [whatsappAvatarPath, setWhatsappAvatarPath] = useState<string | null>(null);
  const [avatarLoading, setAvatarLoading] = useState(true);
  const [avatarRemoving, setAvatarRemoving] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingWhatsapp(true);
    profileRepository.getOwnCoachWhatsappNumber(profileId)
      .then((number) => {
        if (cancelled) return;
        const localNumber = getColombianMobileNumber(number);
        setWhatsappNumber(localNumber ?? '');
        setSavedWhatsappNumber(localNumber ?? '');
        setLegacyWhatsappNumber(localNumber === null ? number : null);
      })
      .catch((error: unknown) => {
        if (!cancelled) setWhatsappFeedback({ type: 'error', message: error instanceof Error ? error.message : 'No se pudo cargar tu número de WhatsApp.' });
      })
      .finally(() => { if (!cancelled) setLoadingWhatsapp(false); });
    return () => { cancelled = true; };
  }, [profileId]);

  useEffect(() => {
    let cancelled = false;
    setAvatarLoading(true);
    profileRepository.getTenantWhatsappAvatar()
      .then((path) => { if (!cancelled) setWhatsappAvatarPath(path); })
      .catch((error: unknown) => { if (!cancelled) setAvatarError(error instanceof Error ? error.message : 'No se pudo cargar el avatar.'); })
      .finally(() => { if (!cancelled) setAvatarLoading(false); });
    return () => { cancelled = true; };
  }, [tenantId]);

  const changeNumber = (value: string) => {
    setWhatsappNumber(value);
    setWhatsappFeedback(null);
  };

  const saveNumber = async (remove = false) => {
    setSavingWhatsapp(true);
    setWhatsappFeedback(null);
    try {
      const number = await profileRepository.setOwnCoachWhatsappNumber(!remove && whatsappNumber ? toColombianWhatsappNumber(whatsappNumber) : '');
      const localNumber = getColombianMobileNumber(number) ?? '';
      setWhatsappNumber(localNumber);
      setSavedWhatsappNumber(localNumber);
      setLegacyWhatsappNumber(null);
      setWhatsappFeedback({ type: 'success', message: 'Número de WhatsApp guardado.' });
    } catch (error) {
      setWhatsappFeedback({ type: 'error', message: error instanceof Error ? error.message : 'No se pudo guardar tu número de WhatsApp.' });
    } finally {
      setSavingWhatsapp(false);
    }
  };

  const uploadAvatar = async (file: File) => {
    if (!tenantId) throw new Error('No se encontró el gimnasio de esta cuenta.');
    const path = await profileRepository.setTenantWhatsappAvatar(file, tenantId, whatsappAvatarPath);
    setWhatsappAvatarPath(path);
    setAvatarError(null);
    return profileRepository.getPublicMediaUrl(path) ?? '';
  };

  const removeAvatar = async () => {
    if (!tenantId) return;
    setAvatarRemoving(true);
    setAvatarError(null);
    try {
      await profileRepository.setTenantWhatsappAvatar(null, tenantId, whatsappAvatarPath);
      setWhatsappAvatarPath(null);
    } catch (error) {
      setAvatarError(error instanceof Error ? error.message : 'No se pudo quitar el avatar.');
    } finally {
      setAvatarRemoving(false);
    }
  };

  return {
    number: whatsappNumber,
    savedNumber: savedWhatsappNumber,
    legacyNumber: legacyWhatsappNumber,
    loadingNumber: loadingWhatsapp,
    savingNumber: savingWhatsapp,
    numberFeedback: whatsappFeedback,
    avatarPath: whatsappAvatarPath,
    avatarUrl: profileRepository.getPublicMediaUrl(whatsappAvatarPath),
    avatarLoading,
    avatarRemoving,
    avatarError,
    changeNumber,
    saveNumber,
    uploadAvatar,
    removeAvatar,
  };
}
