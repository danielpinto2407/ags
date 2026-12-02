import { useCallback, useEffect, useState } from 'react';
import { platformEquipmentRepository, type PlatformAuditEvent } from '@/data/platformEquipmentRepository';
import type { PlatformStatus } from '@/app/platform/usePlatformStatus';

export function usePlatformAudit(status: PlatformStatus, active: boolean) {
  const { setLoading, setError } = status;
  const [auditEvents, setAuditEvents] = useState<PlatformAuditEvent[]>([]);
  const [auditFilters, setAuditFilters] = useState({ tenantId: '', action: '', requestId: '' });

  const loadPlatformAudit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAuditEvents(await platformEquipmentRepository.listPlatformAuditEvents(auditFilters));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar la auditoría operativa.');
    } finally {
      setLoading(false);
    }
  }, [auditFilters, setLoading, setError]);

  useEffect(() => {
    if (active) void loadPlatformAudit();
  }, [active, loadPlatformAudit]);

  return { auditEvents, auditFilters, setAuditFilters, loadPlatformAudit };
}
