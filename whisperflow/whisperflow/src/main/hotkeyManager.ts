/**
 * src/main/hotkeyManager.ts
 * Wraps Electron's globalShortcut with toggle-to-talk logic.
 * Contributors: swap for uiohook-napi to get true key-up events (hold-to-talk).
 */
import { globalShortcut, BrowserWindow } from 'electron';
import { IPC } from '../shared/types';

type HotkeyCallback = () => void;

export class HotkeyManager {
  private currentHotkey: string | null = null;
  private isRecording = false;
  private window: BrowserWindow | null = null;

  setWindow(win: BrowserWindow): void { this.window = win; }

  register(accelerator: string, onStart: HotkeyCallback, onStop: HotkeyCallback): boolean {
    this.unregister();
    const registered = globalShortcut.register(accelerator, () => {
      if (!this.isRecording) {
        this.isRecording = true;
        this.window?.webContents.send(IPC.HOTKEY_PRESSED);
        onStart();
      } else {
        this.isRecording = false;
        this.window?.webContents.send(IPC.HOTKEY_RELEASED);
        onStop();
      }
    });
    if (registered) this.currentHotkey = accelerator;
    return registered;
  }

  unregister(): void {
    if (this.currentHotkey) { globalShortcut.unregister(this.currentHotkey); this.currentHotkey = null; }
  }

  unregisterAll(): void { globalShortcut.unregisterAll(); this.currentHotkey = null; this.isRecording = false; }
  get activeHotkey(): string | null { return this.currentHotkey; }
}
