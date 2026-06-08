/**
 * src/main/audioRecorder.ts
 * State machine for the Main process. Actual recording happens in the Renderer
 * via MediaRecorder (Web API). This class tracks recording status for Main.
 */
export type RecordingState = 'idle' | 'recording' | 'transcribing';

export class AudioRecorder {
  private _state: RecordingState = 'idle';
  get state(): RecordingState { return this._state; }
  markStarted(): void     { this._state = 'recording'; }
  markTranscribing(): void { this._state = 'transcribing'; }
  markIdle(): void         { this._state = 'idle'; }
  canStartRecording(): boolean { return this._state === 'idle'; }
}
