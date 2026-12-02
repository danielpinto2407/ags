export type PlatformTenantStatus = 'ACTIVE' | 'SUSPENDED';

export interface PlatformTenant {
  id: string;
  name: string;
  subdomain: string;
  description: string;
  status: PlatformTenantStatus;
}

export interface CoachProfile {
  id: string;
  tenantId: string;
  role: 'coach_admin';
  status: 'ACTIVE' | 'INACTIVE';
  fullName: string;
}

export type CoachInvitationStatus = 'PENDING' | 'ACCEPTED' | 'CANCELLED' | 'EXPIRED' | 'FAILED';

export interface CoachInvitation {
  id: string;
  email: string;
  status: CoachInvitationStatus;
  createdAt: string;
  expiresAt: string;
  acceptedAt: string | null;
  authUserId: string | null;
  lastSentAt: string | null;
  resendCount: number;
}

export type PlatformAuditAction =
  | 'coach_invitation_provisioned'
  | 'coach_invitation_provision_failed'
  | 'coach_invitation_resend_failed'
  | 'coach_invitation_resend_succeeded'
  | 'coach_invitation_cancel_failed'
  | 'coach_invitation_cancel_succeeded'
  | 'coach_invitation_accepted'
  | 'coach_invitation_accept_failed'
  | 'personalized_invitation_accepted'
  | 'personalized_invitation_accept_failed'
  | 'coach_status_updated'
  | 'coach_status_update_failed'
  | 'platform_invitation_expired';

export interface PlatformAuditEvent {
  id: string;
  createdAt: string;
  actorProfileId: string | null;
  actorName: string | null;
  tenantId: string | null;
  tenantName: string | null;
  action: PlatformAuditAction;
  targetType: string;
  targetId: string | null;
  metadata: Record<string, unknown>;
  requestId: string | null;
  retentionUntil: string;
}

export interface TenantEquipmentOption {
  id: string;
  tenantId: string;
  name: string;
  position: number;
  archivedAt: string | null;
  // Set for options linked to the general exercise catalog; renaming keeps the link.
  equipmentCode: string | null;
}
