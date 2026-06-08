import React from 'react';
import type { RecorderState } from '../hooks/useRecorder';

interface Props { state: RecorderState; onStart: () => void; onStop: () => void; hotkey: string; }

export const RecordButton: React.FC<Props> = ({ state, onStart, onStop, hotkey }) => {
  const isRecording    = state === 'recording';
  const isTranscribing = state === 'transcribing';
  const labels: Record<RecorderState, string> = {
    idle:         `Press ${hotkey} or click to record`,
    recording:    'Recording… press hotkey or click to stop',
    transcribing: 'Transcribing…',
    error:        'Error — ready to retry',
  };
  const colors: Record<RecorderState, string> = {
    idle: '#4f98a3', recording: '#dd6974', transcribing: '#e8af34', error: '#d163a7',
  };
  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <button onClick={() => isRecording ? onStop() : !isTranscribing && onStart()}
        disabled={isTranscribing} aria-label={labels[state]}
        style={{ width: 120, height: 120, borderRadius: '50%', border: 'none',
          cursor: isTranscribing ? 'not-allowed' : 'pointer', background: colors[state],
          animation: isRecording ? 'pulse 1.2s ease-in-out infinite' : 'none',
          transition: 'background 0.3s ease', fontSize: '2.5rem' }}>
        {isRecording ? '⏹' : isTranscribing ? '⏳' : '🎙'}
      </button>
      <p style={{ marginTop: '1rem', color: '#7a7974', fontSize: '0.875rem' }}>{labels[state]}</p>
      <style>{`@keyframes pulse { 0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(221,105,116,.4)} 50%{transform:scale(1.06);box-shadow:0 0 0 16px rgba(221,105,116,0)} }`}</style>
    </div>
  );
};
