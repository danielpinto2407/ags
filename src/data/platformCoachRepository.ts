import { requireSupabaseClient } from '@/data/supabase/client';
import type { CoachInvitation, CoachProfile } from '@/domain/platform';

const COACH_FUNCTION = 'platform-provision-coach';

interface CoachLifecyclePayload {
  coaches?: Array<{ id: string; tenant_id: string; role: 'coach_admin'; status: 'ACTIVE' | 'INACTIVE'; full_name: string }>;
  invitations?: Array<{ id: string; email: string; status: CoachInvitation['status']; created_at: string; expires_at: string; accepted_at: string | null; auth_user_id: string | null; last_sent_at: string | null; resend_count: number }>;
}

export const platformCoachRepository = {
  async provisionCoach(input: { tenantId: string; email: string; fullName: string }): Promise<void> {
    const { error } = await requireSupabaseClient().functions.invoke(COACH_FUNCTION, {
      body: { action: 'provision', tenant_id: input.tenantId, email: input.email, full_name: input.fullName },
    });
    if (error) throw new Error(error.message.includes('coach_invitation_pending') ? 'Ya existe una invitación pendiente para este correo.' : 'No se pudo crear el coach.');
  },

  async listCoachInvitations(tenantId: string): Promise<{ coaches: CoachProfile[]; invitations: CoachInvitation[] }> {
    const { data, error } = await requireSupabaseClient().functions.invoke(COACH_FUNCTION, {
      body: { action: 'list', tenant_id: tenantId },
    });
    if (error) throw new Error('No se pudo cargar el estado de los coaches.');
    const payload = data as CoachLifecyclePayload;
    return {
      coaches: (payload?.coaches ?? []).map((coach) => ({ id: coach.id, tenantId: coach.tenant_id, role: coach.role, status: coach.status, fullName: coach.full_name })),
      invitations: (payload?.invitations ?? []).map((invitation) => ({ id: invitation.id, email: invitation.email, status: invitation.status, createdAt: invitation.created_at, expiresAt: invitation.expires_at, acceptedAt: invitation.accepted_at, authUserId: invitation.auth_user_id, lastSentAt: invitation.last_sent_at, resendCount: invitation.resend_count ?? 0 })),
    };
  },

  async setCoachStatus(coachId: string, active: boolean): Promise<void> {
    const { error } = await requireSupabaseClient().functions.invoke(COACH_FUNCTION, {
      body: { action: 'set_status', tenant_id: '', coach_id: coachId, status: active ? 'ACTIVE' : 'INACTIVE' },
    });
    if (error) throw new Error('No se pudo actualizar el acceso del coach.');
  },

  async resendCoachInvitation(tenantId: string, invitationId: string): Promise<void> {
    const { error } = await requireSupabaseClient().functions.invoke(COACH_FUNCTION, {
      body: { action: 'resend', tenant_id: tenantId, invitation_id: invitationId, email: '', full_name: '' },
    });
    if (error) throw new Error('No se pudo reenviar la invitación.');
  },

  async cancelCoachInvitation(tenantId: string, invitationId: string): Promise<void> {
    const { error } = await requireSupabaseClient().functions.invoke(COACH_FUNCTION, {
      body: { action: 'cancel', tenant_id: tenantId, invitation_id: invitationId, email: '', full_name: '' },
    });
    if (error) throw new Error('No se pudo cancelar la invitación.');
  },
};
