import { useEffect, useState, useCallback } from 'react';
import type { AppSettings, ProviderMeta } from '../../shared/types';

export function useSettings() {
  const [settings, setSettings]   = useState<AppSettings | null>(null);
  const [providers, setProviders] = useState<ProviderMeta[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([window.whisperflow.getSettings(), window.whisperflow.listProviders()])
      .then(([s, p]) => { setSettings(s); setProviders(p); setIsLoading(false); });
  }, []);

  const updateSettings = useCallback(async (partial: Partial<AppSettings>) => {
    await window.whisperflow.saveSettings(partial);
    setSettings((prev) => prev ? { ...prev, ...partial } : null);
  }, []);

  return { settings, providers, isLoading, updateSettings };
}
