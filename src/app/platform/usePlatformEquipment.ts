import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { platformEquipmentRepository } from '@/data/platformEquipmentRepository';
import type { TenantEquipmentOption } from '@/domain/platform';
import type { PlatformStatus } from '@/app/platform/usePlatformStatus';

const toDraftNames = (options: TenantEquipmentOption[]) => (
  Object.fromEntries(options.map((option) => [option.id, option.name]))
);

export function usePlatformEquipment(status: PlatformStatus, selectedTenantId: string) {
  const { setLoading, setError, setNotice, runSave } = status;
  const [options, setOptions] = useState<TenantEquipmentOption[]>([]);
  const [newName, setNewName] = useState('');
  const [draftNames, setDraftNames] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!selectedTenantId) {
      setOptions([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    platformEquipmentRepository.listOptions(selectedTenantId)
      .then((data) => {
        if (cancelled) return;
        setOptions(data);
        setDraftNames(toDraftNames(data));
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los equipos.');
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [selectedTenantId, setLoading, setError]);

  const reloadOptions = useCallback(async () => {
    if (!selectedTenantId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await platformEquipmentRepository.listOptions(selectedTenantId);
      setOptions(data);
      setDraftNames(toDraftNames(data));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los equipos.');
    } finally {
      setLoading(false);
    }
  }, [selectedTenantId, setLoading, setError]);

  const createOption = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    return runSave('new', 'No se pudo agregar el equipo.', async () => {
      await platformEquipmentRepository.createOption(selectedTenantId, newName);
      setNewName('');
      setNotice('Equipo agregado.');
      await reloadOptions();
    });
  };

  const renameOption = (option: TenantEquipmentOption) => (
    runSave(option.id, 'No se pudo actualizar el equipo.', async () => {
      await platformEquipmentRepository.renameOption(option.id, selectedTenantId, draftNames[option.id] ?? option.name);
      setNotice('Nombre actualizado.');
      await reloadOptions();
    })
  );

  const setArchived = (option: TenantEquipmentOption, archived: boolean) => (
    runSave(option.id, 'No se pudo cambiar el estado del equipo.', async () => {
      await platformEquipmentRepository.setArchived(option.id, selectedTenantId, archived);
      setNotice(archived ? 'Equipo archivado.' : 'Equipo restaurado.');
      await reloadOptions();
    })
  );

  const changeDraftName = (optionId: string, value: string) => {
    setDraftNames((current) => ({ ...current, [optionId]: value }));
  };

  return {
    options,
    newName,
    setNewName,
    draftNames,
    changeDraftName,
    reloadOptions,
    createOption,
    renameOption,
    setArchived,
  };
}
