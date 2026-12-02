import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { platformTenantRepository } from '@/data/platformTenantRepository';
import type { PlatformTenant } from '@/domain/platform';
import type { PlatformStatus } from '@/app/platform/usePlatformStatus';

export interface TenantDraft {
  name: string;
  subdomain: string;
  description: string;
  status: 'ACTIVE' | 'SUSPENDED';
}

const EMPTY_TENANT_DRAFT: TenantDraft = { name: '', subdomain: '', description: '', status: 'ACTIVE' };

export function usePlatformTenants(status: PlatformStatus) {
  const { setLoading, setError, setNotice, runSave } = status;
  const [tenants, setTenants] = useState<PlatformTenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [tenantDraft, setTenantDraft] = useState<TenantDraft>(EMPTY_TENANT_DRAFT);
  const [editingTenantId, setEditingTenantId] = useState<string | null>(null);

  const loadTenants = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await platformTenantRepository.listTenants();
      setTenants(data);
      setSelectedTenantId((current) => current || data[0]?.id || '');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los gimnasios.');
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError]);

  useEffect(() => { void loadTenants(); }, [loadTenants]);

  const selectedTenant = tenants.find((tenant) => tenant.id === selectedTenantId) ?? null;

  const startEditTenant = (tenant: PlatformTenant) => {
    setSelectedTenantId(tenant.id);
    setEditingTenantId(tenant.id);
    setTenantDraft({ name: tenant.name, subdomain: tenant.subdomain, description: tenant.description, status: tenant.status });
  };

  const cancelTenantEdit = () => {
    setEditingTenantId(null);
    setTenantDraft(EMPTY_TENANT_DRAFT);
  };

  const changeTenantDraft = (key: keyof TenantDraft, value: string) => {
    setTenantDraft((current) => ({
      ...current,
      [key]: key === 'subdomain'
        ? value.toLowerCase().replace(/[^a-z0-9-]/g, '')
        : key === 'status'
          ? value as TenantDraft['status']
          : value,
    }));
  };

  const submitTenant = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    return runSave('tenant', 'No se pudo guardar el gimnasio.', async () => {
      if (editingTenantId) {
        await platformTenantRepository.updateTenant({
          id: editingTenantId,
          name: tenantDraft.name,
          subdomain: tenantDraft.subdomain,
          description: tenantDraft.description,
          status: tenantDraft.status,
        });
        setNotice('Gimnasio actualizado.');
      } else {
        await platformTenantRepository.createTenant({
          name: tenantDraft.name,
          subdomain: tenantDraft.subdomain,
          description: tenantDraft.description,
        });
        setNotice('Gimnasio creado.');
      }
      cancelTenantEdit();
      await loadTenants();
    });
  };

  return {
    tenants,
    selectedTenantId,
    setSelectedTenantId,
    selectedTenant,
    tenantDraft,
    editingTenantId,
    startEditTenant,
    cancelTenantEdit,
    changeTenantDraft,
    submitTenant,
  };
}
