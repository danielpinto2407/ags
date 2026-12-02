import { useCallback, useEffect, useRef, useState } from 'react';
import { platformAuditRepository } from '@/data/platformAuditRepository';
import type { PlatformAuditEvent } from '@/domain/platform';
import type { PlatformStatus } from '@/app/platform/usePlatformStatus';

export function usePlatformAudit(status: PlatformStatus, active: boolean) {
  const { setLoading, setError } = status;
  const [auditEvents, setAuditEvents] = useState<PlatformAuditEvent[]>([]);
  const [auditFilters, setAuditFilters] = useState({ tenantId: '', action: '', requestId: '' });
  const latestRequestRef = useRef(0);

  const loadPlatformAudit = useCallback(async () => {
    const requestId = ++latestRequestRef.current;
    const isLatest = () => requestId === latestRequestRef.current;
    setLoading(true);
    setError(null);
    try {
      const events = await platformAuditRepository.listPlatformAuditEvents(auditFilters);
      if (isLatest()) setAuditEvents(events);
    } catch (loadError) {
      if (isLatest()) setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar la auditoría operativa.');
    } finally {
      if (isLatest()) setLoading(false);
    }
  }, [auditFilters, setLoading, setError]);

  useEffect(() => {
    if (active) void loadPlatformAudit();
  }, [active, loadPlatformAudit]);

  return { auditEvents, auditFilters, setAuditFilters, loadPlatformAudit };
}
