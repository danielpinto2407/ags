import { requireSupabaseClient } from '@/data/supabase/client';
import type { PlatformTenant, PlatformTenantStatus } from '@/domain/platform';

export const platformTenantRepository = {
  async listTenants(): Promise<PlatformTenant[]> {
    const { data, error } = await requireSupabaseClient()
      .from('tenants')
      .select('id, name, subdomain, description, status')
      .order('name');
    if (error) throw new Error('No se pudieron cargar los gimnasios.');
    return (data ?? []).map((tenant) => ({
      id: tenant.id,
      name: tenant.name,
      subdomain: tenant.subdomain,
      description: tenant.description ?? '',
      status: tenant.status,
    }));
  },

  async createTenant(input: { name: string; subdomain: string; description: string }): Promise<string> {
    const { data, error } = await requireSupabaseClient().rpc('create_platform_tenant', {
      p_name: input.name,
      p_subdomain: input.subdomain,
      p_description: input.description,
    });
    if (error) throw new Error(error.message.includes('tenant_subdomain_taken')
      ? 'Ese subdominio ya está registrado.'
      : 'No se pudo crear el gimnasio.');
    if (typeof data !== 'string') throw new Error('El servidor no confirmó el gimnasio creado.');
    return data;
  },

  async updateTenant(input: { id: string; name: string; subdomain: string; description: string; status: PlatformTenantStatus }): Promise<void> {
    const { error } = await requireSupabaseClient().rpc('update_platform_tenant', {
      p_tenant_id: input.id,
      p_name: input.name,
      p_subdomain: input.subdomain,
      p_description: input.description,
      p_status: input.status,
    });
    if (error) throw new Error(error.message.includes('tenant_subdomain_taken')
      ? 'Ese subdominio ya está registrado.'
      : 'No se pudo actualizar el gimnasio.');
  },
};
