/**
 * src/shared/types.ts
 * Shared interfaces used by both the Main (Node) and Renderer (Browser) processes.
 */

export type ProviderId = 'groq' | 'openai' | 'gemini' | 'ollama' | 'local';

export interface ProviderMeta {
  id: ProviderId;
  name: string;
  description: string;
  requiresApiKey: boolean;
  apiKeyUrl?: string;
}

export interface TranscriptionResult {
  text: string;
  durationMs: number;
  provider: ProviderId;
}

export interface TranscriptionProvider {
  readonly meta: ProviderMeta;
  transcribe(audioBlob: Blob, apiKey: string): Promise<TranscriptionResult>;
}

export interface AppSettings {
  providerId: ProviderId;
  apiKeys: Partial<Record<ProviderId, string>>;
  hotkey: string;
  insertionMethod: 'clipboard' | 'keyboard';
  showNotifications: boolean;
  playSounds: boolean;
  aiPostProcessPrompt: string;
}

export const IPC = {
  GET_SETTINGS:        'settings:get',
  SAVE_SETTINGS:       'settings:save',
  START_RECORDING:     'recording:start',
  STOP_RECORDING:      'recording:stop',
  TRANSCRIBE:          'transcription:run',
  INSERT_TEXT:         'text:insert',
  GET_PROVIDERS:       'providers:list',
  RECORDING_STARTED:   'recording:started',
  RECORDING_STOPPED:   'recording:stopped',
  TRANSCRIPTION_DONE:  'transcription:done',
  TRANSCRIPTION_ERROR: 'transcription:error',
  HOTKEY_PRESSED:      'hotkey:pressed',
  HOTKEY_RELEASED:     'hotkey:released',
} as const;

export type IpcChannel = (typeof IPC)[keyof typeof IPC];

export class TranscriptionError extends Error {
  constructor(
    message: string,
    public readonly provider: ProviderId,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'TranscriptionError';
  }
}
