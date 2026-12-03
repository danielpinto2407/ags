import { requireSupabaseClient } from '@/data/supabase/client';
import type { PlatformAuditEvent } from '@/domain/platform';

interface PlatformAuditRpcRow {
  id: string;
  created_at: string;
  actor_profile_id: string | null;
  actor_name: string | null;
  tenant_id: string | null;
  tenant_name: string | null;
  action: PlatformAuditEvent['action'];
  target_type: string;
  target_id: string | null;
  metadata: Record<string, unknown> | null;
  request_id: string | null;
  retention_until: string;
}

export const platformAuditRepository = {
  async listPlatformAuditEvents(filters: { tenantId?: string; action?: string; requestId?: string } = {}): Promise<PlatformAuditEvent[]> {
    const { data, error } = await requireSupabaseClient().rpc('list_platform_audit_events', {
      p_tenant_id: filters.tenantId || undefined,
      p_action: filters.action || undefined,
      p_request_id: filters.requestId?.trim() || undefined,
      p_limit: 100,
    });
    if (error) throw new Error('No se pudo cargar la auditoría operativa.');
    return ((data ?? []) as PlatformAuditRpcRow[]).map((event: PlatformAuditRpcRow) => ({
      id: event.id,
      createdAt: event.created_at,
      actorProfileId: event.actor_profile_id,
      actorName: event.actor_name,
      tenantId: event.tenant_id,
      tenantName: event.tenant_name,
      action: event.action,
      targetType: event.target_type,
      targetId: event.target_id,
      metadata: event.metadata ?? {},
      requestId: event.request_id,
      retentionUntil: event.retention_until,
    }));
  },
};
