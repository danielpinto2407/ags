import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  platformEquipmentRepository,
  type CoachInvitation,
  type CoachProfile,
} from '@/data/platformEquipmentRepository';
import type { PlatformStatus } from '@/app/platform/usePlatformStatus';

export function usePlatformCoaches(status: PlatformStatus, selectedTenantId: string, active: boolean) {
  const { setLoading, setError, setNotice, runSave } = status;
  const [coachDraft, setCoachDraft] = useState({ fullName: '', email: '' });
  const [coachProfiles, setCoachProfiles] = useState<CoachProfile[]>([]);
  const [coachInvitations, setCoachInvitations] = useState<CoachInvitation[]>([]);

  useEffect(() => {
    if (!active || !selectedTenantId) return;
    let cancelled = false;
    setLoading(true);
    platformEquipmentRepository.listCoachInvitations(selectedTenantId)
      .then((result) => {
        if (cancelled) return;
        setCoachProfiles(result.coaches);
        setCoachInvitations(result.invitations);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el estado de los coaches.');
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [active, selectedTenantId, setLoading, setError]);

  const reloadLifecycle = useCallback(async () => {
    const lifecycle = await platformEquipmentRepository.listCoachInvitations(selectedTenantId);
    setCoachProfiles(lifecycle.coaches);
    setCoachInvitations(lifecycle.invitations);
  }, [selectedTenantId]);

  const latestInvitations = useMemo(() => Array.from(
    new Map(
      [...coachInvitations]
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
        .map((invitation) => [invitation.email.toLowerCase(), invitation])
    ).values()
  ), [coachInvitations]);

  const changeCoachDraft = (key: 'fullName' | 'email', value: string) => {
    setCoachDraft((current) => ({ ...current, [key]: value }));
  };

  const provisionCoach = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedTenantId) return Promise.resolve();
    return runSave('coach', 'No se pudo crear el coach.', async () => {
      await platformEquipmentRepository.provisionCoach({
        tenantId: selectedTenantId,
        email: coachDraft.email,
        fullName: coachDraft.fullName,
      });
      setCoachDraft({ fullName: '', email: '' });
      setNotice('Coach invitado. Recibirá un correo para activar su acceso.');
      await reloadLifecycle();
    });
  };

  const resendInvitation = (invitationId: string) => (
    runSave(invitationId, 'No se pudo reenviar la invitación.', async () => {
      await platformEquipmentRepository.resendCoachInvitation(selectedTenantId, invitationId);
      await reloadLifecycle();
      setNotice('Invitación reenviada.');
    })
  );

  const cancelInvitation = (invitationId: string) => (
    runSave(invitationId, 'No se pudo cancelar la invitación.', async () => {
      await platformEquipmentRepository.cancelCoachInvitation(selectedTenantId, invitationId);
      await reloadLifecycle();
      setNotice('Invitación cancelada.');
    })
  );

  const setCoachStatus = async (coachId: string, activeStatus: boolean) => {
    await platformEquipmentRepository.setCoachStatus(coachId, activeStatus);
    await reloadLifecycle();
  };

  return {
    coachDraft,
    coachProfiles,
    latestInvitations,
    changeCoachDraft,
    provisionCoach,
    resendInvitation,
    cancelInvitation,
    setCoachStatus,
  };
}
