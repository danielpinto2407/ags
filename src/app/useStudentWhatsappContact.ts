import { useCallback, useEffect, useState } from 'react';
import { profileRepository } from '@/data/profileRepository';

export type StudentWhatsappContactData = Awaited<ReturnType<typeof profileRepository.getOwnCoachWhatsappContact>>;

export function useStudentWhatsappContact() {
  const [contact, setContact] = useState<StudentWhatsappContactData>(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoadError(false);
    profileRepository.getOwnCoachWhatsappContact()
      .then((result) => { if (!cancelled) setContact(result); })
      .catch(() => { if (!cancelled) { setContact(null); setLoadError(true); } });
    return () => { cancelled = true; };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);
  const avatarUrl = profileRepository.getPublicMediaUrl(contact?.avatarPath ?? null);

  return { contact, loadError, avatarUrl, retry };
}
