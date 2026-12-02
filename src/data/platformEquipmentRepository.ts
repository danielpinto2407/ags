import { requireSupabaseClient } from '@/data/supabase/client';
import type { TenantEquipmentOption } from '@/domain/platform';

const OPTION_COLUMNS = 'id, tenant_id, name, position, archived_at, equipment_code';
const MAX_OPTION_NAME_LENGTH = 80;

interface EquipmentOptionRow {
  id: string;
  tenant_id: string;
  name: string;
  position: number;
  archived_at: string | null;
  equipment_code: string | null;
}

function toEquipmentOption(row: EquipmentOptionRow): TenantEquipmentOption {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    position: row.position,
    archivedAt: row.archived_at,
    equipmentCode: row.equipment_code,
  };
}

function normalizeOptionName(name: string): string {
  const normalized = name.trim();
  if (!normalized) throw new Error('Escribe el nombre del equipo.');
  if (normalized.length > MAX_OPTION_NAME_LENGTH) throw new Error('El nombre no puede superar 80 caracteres.');
  return normalized;
}

export const platformEquipmentRepository = {
  async listOptions(tenantId: string): Promise<TenantEquipmentOption[]> {
    const { data, error } = await requireSupabaseClient()
      .from('tenant_equipment_options')
      .select(OPTION_COLUMNS)
      .eq('tenant_id', tenantId)
      .order('position');
    if (error) throw new Error('No se pudieron cargar los equipos configurados.');
    return ((data ?? []) as unknown as EquipmentOptionRow[]).map(toEquipmentOption);
  },

  async createOption(tenantId: string, name: string): Promise<TenantEquipmentOption> {
    const normalized = normalizeOptionName(name);

    const client = requireSupabaseClient();
    const { data: current, error: positionError } = await client
      .from('tenant_equipment_options')
      .select('position')
      .eq('tenant_id', tenantId)
      .is('archived_at', null)
      .order('position', { ascending: false })
      .limit(1);
    if (positionError) throw new Error('No se pudo calcular la posición del equipo.');

    const position = (current?.[0]?.position ?? 0) + 1;
    const { data, error } = await client
      .from('tenant_equipment_options')
      .insert({ tenant_id: tenantId, name: normalized, position })
      .select(OPTION_COLUMNS)
      .single();
    if (error) throw new Error(error.message.includes('tenant_equipment_options_tenant_name_unique')
      ? 'Ya existe una opción con ese nombre.'
      : 'No se pudo crear la opción de equipo.');
    return toEquipmentOption(data as unknown as EquipmentOptionRow);
  },

  async renameOption(optionId: string, tenantId: string, name: string): Promise<void> {
    const normalized = normalizeOptionName(name);

    const { error } = await requireSupabaseClient()
      .from('tenant_equipment_options')
      .update({ name: normalized })
      .eq('id', optionId)
      .eq('tenant_id', tenantId);
    if (error) throw new Error('No se pudo renombrar la opción de equipo.');
  },

  async setArchived(optionId: string, tenantId: string, archived: boolean): Promise<void> {
    const { error } = await requireSupabaseClient()
      .from('tenant_equipment_options')
      .update({ archived_at: archived ? new Date().toISOString() : null })
      .eq('id', optionId)
      .eq('tenant_id', tenantId);
    if (error) throw new Error(archived
      ? 'No se pudo archivar la opción de equipo.'
      : 'No se pudo restaurar la opción de equipo.');
  },
};
