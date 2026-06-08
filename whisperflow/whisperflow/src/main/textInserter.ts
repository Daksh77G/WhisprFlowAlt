/**
 * src/main/textInserter.ts
 * Inserts transcribed text into the active application.
 * Default: clipboard + simulated Ctrl/Cmd+V (no native binaries needed).
 * TODO: keyboard simulation via @jitsi/robotjs — see CONTRIBUTING.md.
 */
import { clipboard } from 'electron';
import type { AppSettings } from '../shared/types';

const REFOCUS_DELAY_MS = 150;

export async function insertText(text: string, method: AppSettings['insertionMethod']): Promise<void> {
  if (method === 'keyboard') throw new Error('Keyboard insertion not yet implemented. Use Clipboard mode.');
  return insertViaClipboard(text);
}

async function insertViaClipboard(text: string): Promise<void> {
  const previousText  = clipboard.readText();
  const previousImage = clipboard.readImage();
  clipboard.writeText(text);
  await delay(REFOCUS_DELAY_MS);
  simulatePaste();
  await delay(500);
  if (!previousImage.isEmpty()) clipboard.writeImage(previousImage);
  else clipboard.writeText(previousText);
}

function simulatePaste(): void {
  const { execSync } = require('child_process') as typeof import('child_process');
  try {
    if (process.platform === 'win32') {
      execSync(`powershell -NoProfile -Command "$wsh = New-Object -ComObject WScript.Shell; $wsh.SendKeys('^v')"`, { timeout: 3000 });
    } else if (process.platform === 'darwin') {
      execSync(`osascript -e 'tell application "System Events" to keystroke "v" using command down'`, { timeout: 3000 });
    } else {
      execSync('xdotool key ctrl+v', { timeout: 3000 });
    }
  } catch (err) {
    console.warn('[TextInserter] simulatePaste failed (text is still on clipboard):', err);
  }
}

function delay(ms: number): Promise<void> { return new Promise((r) => setTimeout(r, ms)); }
