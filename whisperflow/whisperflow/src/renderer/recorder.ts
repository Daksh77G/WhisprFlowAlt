/**
 * src/renderer/recorder.ts
 * Web API audio recording. Runs in Renderer (Chromium). Returns ArrayBuffer for IPC transfer.
 */
export class BrowserRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private stream: MediaStream | null = null;

  async start(): Promise<void> {
    if (this.mediaRecorder?.state === 'recording') return;
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, sampleRate: 16000, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'NotAllowedError')
        throw new Error('Microphone permission denied. Allow access in your OS settings.');
      if (err instanceof DOMException && err.name === 'NotFoundError')
        throw new Error('No microphone found. Connect one and try again.');
      throw err;
    }
    this.chunks = [];
    const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm';
    this.mediaRecorder = new MediaRecorder(this.stream, { mimeType });
    this.mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) this.chunks.push(e.data); };
    this.mediaRecorder.start(250);
  }

  async stop(): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        reject(new Error('stop() called but not recording')); return;
      }
      this.mediaRecorder.onstop = async () => {
        try {
          const blob   = new Blob(this.chunks, { type: this.mediaRecorder!.mimeType });
          const buffer = await blob.arrayBuffer();
          this.cleanup();
          resolve(buffer);
        } catch (e) { reject(e); }
      };
      this.mediaRecorder.stop();
    });
  }

  private cleanup(): void {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null; this.mediaRecorder = null; this.chunks = [];
  }

  get isRecording(): boolean { return this.mediaRecorder?.state === 'recording'; }
}
