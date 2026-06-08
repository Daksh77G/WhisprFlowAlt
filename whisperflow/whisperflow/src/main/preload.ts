/**
 * src/main/preload.ts
 * contextBridge security layer. Renderer only accesses what is explicitly exposed here.
 */
import { contextBridge, ipcRenderer } from 'electron';
import { IPC } from '../shared/types';
import type { AppSettings, TranscriptionResult, ProviderMeta } from '../shared/types';

const api = {
  getSettings:          ():                        Promise<AppSettings>        => ipcRenderer.invoke(IPC.GET_SETTINGS),
  saveSettings:         (s: Partial<AppSettings>): Promise<void>               => ipcRenderer.invoke(IPC.SAVE_SETTINGS, s),
  listProviders:        ():                        Promise<ProviderMeta[]>     => ipcRenderer.invoke(IPC.GET_PROVIDERS),
  transcribe:           (audio: ArrayBuffer):      Promise<TranscriptionResult> => ipcRenderer.invoke(IPC.TRANSCRIBE, audio),
  insertText:           (text: string):            Promise<void>               => ipcRenderer.invoke(IPC.INSERT_TEXT, text),
  onHotkeyPressed:      (cb: () => void) => ipcRenderer.on(IPC.HOTKEY_PRESSED,  cb),
  onHotkeyReleased:     (cb: () => void) => ipcRenderer.on(IPC.HOTKEY_RELEASED, cb),
  onTranscriptionDone:  (cb: (r: TranscriptionResult) => void) => ipcRenderer.on(IPC.TRANSCRIPTION_DONE,  (_e, r) => cb(r)),
  onTranscriptionError: (cb: (m: string) => void)              => ipcRenderer.on(IPC.TRANSCRIPTION_ERROR, (_e, m) => cb(m)),
  removeAllListeners:   (channel: string) => ipcRenderer.removeAllListeners(channel),
};

contextBridge.exposeInMainWorld('whisperflow', api);
export type WhisperFlowApi = typeof api;
