/**
 * src/main/providerRegistry.ts
 * Maps ProviderId → TranscriptionProvider. Add new providers here.
 */
import type { ProviderId, TranscriptionProvider } from '../shared/types';
import { GroqProvider } from './providers/groqProvider';
import { StubProvider } from './providers/stubProvider';

const PROVIDERS = new Map<ProviderId, TranscriptionProvider>([
  ['groq',   new GroqProvider()],
  ['openai', new StubProvider('openai', 'OpenAI Whisper', 'https://platform.openai.com/api-keys')],
  ['gemini', new StubProvider('gemini', 'Google Gemini',  'https://aistudio.google.com/app/apikey')],
  ['ollama', new StubProvider('ollama', 'Ollama (local)', '')],
  ['local',  new StubProvider('local',  'Local Whisper',  '')],
]);

export function getProvider(id: ProviderId): TranscriptionProvider {
  const provider = PROVIDERS.get(id);
  if (!provider) throw new Error(`No provider registered for id "${id}".`);
  return provider;
}

export function listProviders() {
  return Array.from(PROVIDERS.values()).map((p) => p.meta);
}
