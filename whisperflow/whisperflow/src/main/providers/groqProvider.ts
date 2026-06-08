/**
 * src/main/providers/groqProvider.ts
 * Groq Cloud Whisper transcription. BYOK — API key passed at call time.
 */
import FormData from 'form-data';
import axios, { AxiosError } from 'axios';
import type { TranscriptionProvider, TranscriptionResult, ProviderMeta } from '../../shared/types';
import { TranscriptionError } from '../../shared/types';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';
const MODEL        = 'whisper-large-v3-turbo';

export class GroqProvider implements TranscriptionProvider {
  readonly meta: ProviderMeta = {
    id:             'groq',
    name:           'Groq (Whisper)',
    description:    'Fast cloud transcription via Groq API. Free tier available.',
    requiresApiKey: true,
    apiKeyUrl:      'https://console.groq.com/keys',
  };

  async transcribe(audioBlob: Blob, apiKey: string): Promise<TranscriptionResult> {
    if (!apiKey?.trim()) {
      throw new TranscriptionError('No Groq API key configured. Add your key in Settings.', 'groq');
    }
    const startTime   = Date.now();
    const arrayBuffer = await audioBlob.arrayBuffer();
    const buffer      = Buffer.from(arrayBuffer);
    const form        = new FormData();
    form.append('file', buffer, { filename: 'audio.wav', contentType: 'audio/wav' });
    form.append('model', MODEL);
    form.append('response_format', 'json');

    try {
      const response = await axios.post<{ text: string }>(GROQ_API_URL, form, {
        headers: { ...form.getHeaders(), Authorization: `Bearer ${apiKey}` },
        timeout: 30_000,
      });
      return { text: response.data.text.trim(), durationMs: Date.now() - startTime, provider: 'groq' };
    } catch (err) {
      const axiosErr = err as AxiosError<{ error?: { message?: string } }>;
      const status   = axiosErr.response?.status;
      const message  = axiosErr.response?.data?.error?.message ?? axiosErr.message;
      if (status === 401) throw new TranscriptionError('Invalid Groq API key. Check Settings.', 'groq', 401);
      if (status === 429) throw new TranscriptionError('Groq rate limit reached. Wait and retry.', 'groq', 429);
      if (status === 413) throw new TranscriptionError('Audio too large (max 25 MB).', 'groq', 413);
      throw new TranscriptionError(`Groq API error: ${message}`, 'groq', status);
    }
  }
}
