/**
 * src/main/index.ts
 * Electron Main Process entry point. Creates the window, registers hotkey, wires IPC.
 */
import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { HotkeyManager }       from './hotkeyManager';
import { registerIpcHandlers }  from './ipcHandlers';
import { getSettings }          from './settingsStore';
import { IPC }                  from '../shared/types';

const VITE_DEV_SERVER_URL = 'http://localhost:5173';
const RENDERER_DIST       = path.join(__dirname, '..', 'renderer', 'index.html');

let mainWindow: BrowserWindow | null = null;
const hotkeyManager = new HotkeyManager();

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 420, height: 600,
    title: 'WhisperFlow',
    alwaysOnTop: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });
  if (process.env['NODE_ENV'] === 'development') {
    win.loadURL(VITE_DEV_SERVER_URL);
    win.webContents.openDevTools({ mode: 'detach' });
  } else {
    win.loadFile(RENDERER_DIST);
  }
  return win;
}

function setupHotkey(win: BrowserWindow): void {
  const { hotkey } = getSettings();
  const ok = hotkeyManager.register(
    hotkey,
    () => win.webContents.send(IPC.HOTKEY_PRESSED),
    () => win.webContents.send(IPC.HOTKEY_RELEASED),
  );
  if (!ok) {
    win.webContents.once('did-finish-load', () =>
      win.webContents.send(IPC.TRANSCRIPTION_ERROR,
        `Could not register hotkey "${hotkey}". Change it in Settings.`));
  }
}

app.whenReady().then(() => {
  mainWindow = createWindow();
  hotkeyManager.setWindow(mainWindow);
  registerIpcHandlers(mainWindow);
  setupHotkey(mainWindow);
  ipcMain.on(IPC.SAVE_SETTINGS, (_e, partial: Record<string, unknown>) => {
    if (partial['hotkey'] && mainWindow) setupHotkey(mainWindow);
  });
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) mainWindow = createWindow();
  });
});

app.on('window-all-closed', () => { hotkeyManager.unregisterAll(); if (process.platform !== 'darwin') app.quit(); });
app.on('will-quit', () => hotkeyManager.unregisterAll());
