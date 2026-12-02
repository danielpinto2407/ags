import { useState, type FormEvent } from 'react';
import { invitationRepository } from '@/data/invitationRepository';
import { isColombianMobileNumber, toColombianWhatsappNumber } from '@/domain/profile';

interface InvitationAcceptanceOptions {
  invitationId: string;
  acceptanceKind: 'personalized_member' | 'coach_admin';
  onAccepted: () => void;
}

export function useInvitationAcceptance({ invitationId, acceptanceKind, onAccepted }: InvitationAcceptanceOptions) {
  const [fullName, setFullName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (acceptanceKind === 'coach_admin' && !isColombianMobileNumber(whatsappNumber)) {
      setError('Ingresa un celular colombiano de 10 dígitos que empiece por 3.');
      return;
    }
    if (password.length < 10) {
      setError('La contraseña debe tener al menos 10 caracteres.');
      return;
    }
    if (password !== passwordConfirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setIsSubmitting(true);

    try {
      if (acceptanceKind === 'coach_admin') {
        await invitationRepository.acceptCoachInvitation(invitationId, fullName, password, toColombianWhatsappNumber(whatsappNumber));
      } else {
        await invitationRepository.acceptPersonalizedInvitation(invitationId, fullName, password);
      }
      const url = new URL(window.location.href);
      url.searchParams.delete('invitation_id');
      url.searchParams.delete('invitation_role');
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      onAccepted();
    } catch (acceptError) {
      setError(acceptError instanceof Error ? acceptError.message : 'No se pudo activar tu acceso.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    fullName,
    setFullName,
    whatsappNumber,
    setWhatsappNumber,
    password,
    setPassword,
    passwordConfirmation,
    setPasswordConfirmation,
    isSubmitting,
    error,
    handleSubmit,
  };
}
