import { useState } from 'react';

export type PlatformSection = 'tenants' | 'equipment' | 'coaches' | 'audit';

export interface PlatformStatus {
  loading: boolean;
  savingId: string | null;
  error: string | null;
  notice: string | null;
  setLoading: (loading: boolean) => void;
  setError: (message: string | null) => void;
  setNotice: (message: string | null) => void;
  clearMessages: () => void;
  runSave: (savingId: string, fallbackError: string, action: () => Promise<void>) => Promise<void>;
}

export function usePlatformStatus(): PlatformStatus {
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const clearMessages = () => {
    setError(null);
    setNotice(null);
  };

  const runSave = async (id: string, fallbackError: string, action: () => Promise<void>) => {
    setSavingId(id);
    clearMessages();
    try {
      await action();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : fallbackError);
    } finally {
      setSavingId(null);
    }
  };

  return { loading, savingId, error, notice, setLoading, setError, setNotice, clearMessages, runSave };
}
