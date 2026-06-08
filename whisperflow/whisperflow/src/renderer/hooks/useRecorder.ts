import { useEffect, useState, useRef, useCallback } from 'react';
import { BrowserRecorder } from '../recorder';
import { IPC } from '../../shared/types';
import type { TranscriptionResult } from '../../shared/types';

export type RecorderState = 'idle' | 'recording' | 'transcribing' | 'error';

export function useRecorder() {
  const [state, setState]           = useState<RecorderState>('idle');
  const [lastResult, setLastResult] = useState<TranscriptionResult | null>(null);
  const [lastError, setLastError]   = useState<string | null>(null);
  const recorderRef = useRef(new BrowserRecorder());
  const stateRef    = useRef<RecorderState>('idle');
  stateRef.current  = state;

  const startRecording = useCallback(async () => {
    if (stateRef.current !== 'idle') return;
    setLastError(null);
    try { await recorderRef.current.start(); setState('recording'); }
    catch (err) { setLastError(err instanceof Error ? err.message : String(err)); setState('error'); }
  }, []);

  const stopRecording = useCallback(async () => {
    if (stateRef.current !== 'recording') return;
    setState('transcribing');
    try {
      const audioBuffer = await recorderRef.current.stop();
      const result      = await window.whisperflow.transcribe(audioBuffer);
      setLastResult(result); setState('idle');
    } catch (err) {
      setLastError(err instanceof Error ? err.message : String(err));
      setState('error');
      setTimeout(() => setState('idle'), 3000);
    }
  }, []);

  useEffect(() => {
    window.whisperflow.onHotkeyPressed(startRecording);
    window.whisperflow.onHotkeyReleased(stopRecording);
    window.whisperflow.onTranscriptionError((msg) => { setLastError(msg); setState('error'); setTimeout(() => setState('idle'), 3000); });
    return () => {
      window.whisperflow.removeAllListeners(IPC.HOTKEY_PRESSED);
      window.whisperflow.removeAllListeners(IPC.HOTKEY_RELEASED);
      window.whisperflow.removeAllListeners(IPC.TRANSCRIPTION_ERROR);
    };
  }, [startRecording, stopRecording]);

  return { state, lastResult, lastError, startRecording, stopRecording };
}
