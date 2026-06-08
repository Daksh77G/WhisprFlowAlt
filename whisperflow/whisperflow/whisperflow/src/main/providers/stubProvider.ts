/**
 * src/main/providers/stubProvider.ts
 * Placeholder for unimplemented providers. Throws a clear "not yet implemented" error.
 */
import type { TranscriptionProvider, TranscriptionResult, ProviderMeta, ProviderId } from '../../shared/types';
import { TranscriptionError } from '../../shared/types';

export class StubProvider implements TranscriptionProvider {
  readonly meta: ProviderMeta;
  constructor(id: ProviderId, name: string, apiKeyUrl: string) {
    this.meta = {
      id, name,
      description:    `${name} support is coming soon. Contributions welcome!`,
      requiresApiKey: id !== 'local' && id !== 'ollama',
      apiKeyUrl:      apiKeyUrl || undefined,
    };
  }
  async transcribe(_blob: Blob, _key: string): Promise<TranscriptionResult> {
    throw new TranscriptionError(
      `${this.meta.name} is not yet implemented. See CONTRIBUTING.md.`,
      this.meta.id,
    );
  }
}
