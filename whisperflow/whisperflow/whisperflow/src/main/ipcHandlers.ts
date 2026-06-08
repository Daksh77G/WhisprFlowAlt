/**
 * src/main/ipcHandlers.ts
 * Single file registering all IPC handlers. Audit the entire IPC surface here.
 */
import { ipcMain, Notification, BrowserWindow } from 'electron';
import { IPC }               from '../shared/types';
import { getSettings, saveSettings } from './settingsStore';
import { getProvider, listProviders }  from './providerRegistry';
import { insertText }        from './textInserter';
import { AudioRecorder }     from './audioRecorder';
import type { AppSettings }  from '../shared/types';

const recorder = new AudioRecorder();

export function registerIpcHandlers(mainWindow: BrowserWindow): void {
  ipcMain.handle(IPC.GET_SETTINGS,  ()                          => getSettings());
  ipcMain.handle(IPC.SAVE_SETTINGS, (_e, p: Partial<AppSettings>) => saveSettings(p));
  ipcMain.handle(IPC.GET_PROVIDERS, ()                          => listProviders());
  ipcMain.on(IPC.RECORDING_STARTED, ()                          => recorder.markStarted());

  ipcMain.handle(IPC.TRANSCRIBE, async (_event, audioArrayBuffer: ArrayBuffer) => {
    recorder.markTranscribing();
    const settings = getSettings();
    const provider = getProvider(settings.providerId);
    const apiKey   = settings.apiKeys[settings.providerId] ?? '';
    try {
      const blob   = new Blob([audioArrayBuffer], { type: 'audio/wav' });
      const result = await provider.transcribe(blob, apiKey);
      await insertText(result.text, settings.insertionMethod);
      if (settings.showNotifications) {
        new Notification({ title: 'WhisperFlow', body: `"${result.text.substring(0, 80)}${result.text.length > 80 ? '…' : ''}"` }).show();
      }
      mainWindow.webContents.send(IPC.TRANSCRIPTION_DONE, result);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      mainWindow.webContents.send(IPC.TRANSCRIPTION_ERROR, message);
      throw err;
    } finally {
      recorder.markIdle();
    }
  });

  ipcMain.handle(IPC.INSERT_TEXT, async (_e, text: string) => {
    const { insertionMethod } = getSettings();
    await insertText(text, insertionMethod);
  });
}
