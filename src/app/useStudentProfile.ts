import { useEffect, useState } from 'react';
import { profileRepository } from '@/data/profileRepository';
import type { Profile } from '@/domain/profile';

export function useStudentProfile(profile: Profile) {
  const [coachName, setCoachName] = useState<string | null>(null);
  const [coachInfoStatus, setCoachInfoStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [avatarUrl, setAvatarUrl] = useState(() => profileRepository.getPublicMediaUrl(profile.avatar_path));

  useEffect(() => {
    setAvatarUrl(profileRepository.getPublicMediaUrl(profile.avatar_path));
  }, [profile.avatar_path]);

  useEffect(() => {
    let cancelled = false;
    if (profile.role !== 'user_personalized') {
      setCoachInfoStatus('loaded');
      return () => { cancelled = true; };
    }

    setCoachInfoStatus('loading');
    profileRepository.getOwnCoachName()
      .then((name) => {
        if (cancelled) return;
        setCoachName(name);
        setCoachInfoStatus('loaded');
      })
      .catch(() => {
        if (!cancelled) setCoachInfoStatus('error');
      });

    return () => { cancelled = true; };
  }, [profile.id, profile.role]);

  const uploadStudentPhoto = async (file: File) => {
    const nextAvatarUrl = await profileRepository.uploadStudentAvatar(file, profile);
    setAvatarUrl(nextAvatarUrl);
    return nextAvatarUrl;
  };

  return { coachName, coachInfoStatus, avatarUrl, uploadStudentPhoto };
}
