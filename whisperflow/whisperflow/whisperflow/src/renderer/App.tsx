import React, { useState } from 'react';
import { useRecorder }   from './hooks/useRecorder';
import { useSettings }   from './hooks/useSettings';
import { RecordButton }  from './components/RecordButton';
import { SettingsPanel } from './components/SettingsPanel';

export default function App() {
  const [view, setView] = useState<'record' | 'settings'>('record');
  const { state, lastResult, lastError, startRecording, stopRecording } = useRecorder();
  const { settings, providers, isLoading, updateSettings } = useSettings();

  if (isLoading || !settings) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'system-ui', color: '#7a7974' }}>Loading…</div>
  );

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', background: '#f7f6f2', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1.25rem', borderBottom: '1px solid #dcd9d5', background: '#fbfbf9' }}>
        <span style={{ fontWeight: 700, fontSize: '1rem' }}>🎙 WhisperFlow</span>
        <button onClick={() => setView(view === 'record' ? 'settings' : 'record')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.25rem' }} aria-label="Toggle settings">
          {view === 'settings' ? '✕' : '⚙️'}
        </button>
      </header>
      <main style={{ flex: 1, overflow: 'auto' }}>
        {view === 'record' ? (
          <div>
            <RecordButton state={state} onStart={startRecording} onStop={stopRecording} hotkey={settings.hotkey} />
            {lastResult && (
              <div style={{ margin: '0 1.25rem 1rem', padding: '0.75rem 1rem', background: '#f9f8f5', borderRadius: '0.5rem', border: '1px solid #d4d1ca', fontSize: '0.875rem', lineHeight: 1.6 }}>
                <div style={{ fontWeight: 600, marginBottom: '0.25rem', fontSize: '0.75rem', color: '#7a7974' }}>Last transcript · {lastResult.durationMs}ms · {lastResult.provider}</div>
                {lastResult.text}
              </div>
            )}
            {lastError && (
              <div style={{ margin: '0 1.25rem', padding: '0.75rem 1rem', background: '#e0ced7', borderRadius: '0.5rem', fontSize: '0.875rem', color: '#561740' }}>⚠️ {lastError}</div>
            )}
          </div>
        ) : (
          <SettingsPanel settings={settings} providers={providers} onSave={updateSettings} />
        )}
      </main>
    </div>
  );
}
