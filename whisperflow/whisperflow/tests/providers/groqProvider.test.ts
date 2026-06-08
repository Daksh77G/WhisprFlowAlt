import axios from 'axios';
import { GroqProvider } from '../../src/main/providers/groqProvider';
import { TranscriptionError } from '../../src/shared/types';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('GroqProvider', () => {
  const provider = new GroqProvider();

  it('throws TranscriptionError when API key is empty', async () => {
    await expect(provider.transcribe(new Blob(['audio']), '')).rejects.toThrow(TranscriptionError);
  });

  it('returns TranscriptionResult on success', async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: { text: 'Hello world' } });
    const result = await provider.transcribe(new Blob(['audio']), 'test-key');
    expect(result.text).toBe('Hello world');
    expect(result.provider).toBe('groq');
  });

  it('throws 401 error with helpful message', async () => {
    mockedAxios.post.mockRejectedValueOnce({ response: { status: 401, data: {} }, message: 'fail', isAxiosError: true });
    await expect(provider.transcribe(new Blob(['audio']), 'bad-key')).rejects.toMatchObject({ statusCode: 401 });
  });

  it('has correct metadata', () => {
    expect(provider.meta.id).toBe('groq');
    expect(provider.meta.requiresApiKey).toBe(true);
  });
});
