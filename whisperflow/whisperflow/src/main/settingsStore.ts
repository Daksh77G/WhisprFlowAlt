/**
 * src/main/settingsStore.ts
 * Typed electron-store wrapper. Singleton used by all Main-process modules.
 */
import Store from 'electron-store';
import type { AppSettings } from '../shared/types';

const DEFAULTS: AppSettings = {
  providerId: 'groq',
  apiKeys: {},
  hotkey: 'CommandOrControl+Shift+Space',
  insertionMethod: 'clipboard',
  showNotifications: true,
  playSounds: true,
  aiPostProcessPrompt: '',
};

export const store = new Store<AppSettings>({
  name: 'whisperflow-settings',
  defaults: DEFAULTS,
});

export function getSettings(): AppSettings {
  return {
    providerId:          store.get('providerId'),
    apiKeys:             store.get('apiKeys'),
    hotkey:              store.get('hotkey'),
    insertionMethod:     store.get('insertionMethod'),
    showNotifications:   store.get('showNotifications'),
    playSounds:          store.get('playSounds'),
    aiPostProcessPrompt: store.get('aiPostProcessPrompt'),
  };
}

export function saveSettings(partial: Partial<AppSettings>): void {
  (Object.keys(partial) as (keyof AppSettings)[]).forEach((key) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store.set(key, (partial as any)[key]);
  });
}
