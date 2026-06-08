import React, { useState } from 'react';
import type { AppSettings, ProviderMeta } from '../../shared/types';

interface Props { settings: AppSettings; providers: ProviderMeta[]; onSave: (p: Partial<AppSettings>) => void; }

export const SettingsPanel: React.FC<Props> = ({ settings, providers, onSave }) => {
  const [local, setLocal]   = useState(settings);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved]   = useState(false);
  const provider            = providers.find((p) => p.id === local.providerId);
  const input: React.CSSProperties = { width: '100%', padding: '0.5rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #d4d1ca', fontSize: '0.875rem', boxSizing: 'border-box' };
  const update = <K extends keyof AppSettings>(k: K, v: AppSettings[K]) => setLocal((p) => ({ ...p, [k]: v }));

  return (
    <div style={{ padding: '1.25rem', fontFamily: 'system-ui', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <h2 style={{ margin: 0, fontSize: '1rem' }}>⚙️ Settings</h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <label style={{ fontWeight: 600 }}>Transcription Provider</label>
        <select value={local.providerId} onChange={(e) => update('providerId', e.target.value as AppSettings['providerId'])} style={input}>
          {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        {provider?.description && <p style={{ margin: 0, color: '#7a7974', fontSize: '0.75rem' }}>{provider.description}{' '}{provider.apiKeyUrl && <a href={provider.apiKeyUrl} target="_blank" rel="noreferrer">Get API key ↗</a>}</p>}
      </div>

      {provider?.requiresApiKey && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <label style={{ fontWeight: 600 }}>API Key</label>
          <div style={{ position: 'relative' }}>
            <input type={showKey ? 'text' : 'password'} value={local.apiKeys[local.providerId] ?? ''} onChange={(e) => update('apiKeys', { ...local.apiKeys, [local.providerId]: e.target.value })} placeholder="Paste your API key…" style={{ ...input, paddingRight: '3rem' }} autoComplete="off" spellCheck={false} />
            <button onClick={() => setShowKey((v) => !v)} style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }} aria-label="Toggle key visibility">{showKey ? '🙈' : '👁'}</button>
          </div>
          <p style={{ margin: 0, color: '#7a7974', fontSize: '0.75rem' }}>Stored locally on your machine only.</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <label style={{ fontWeight: 600 }}>Push-to-Talk Hotkey</label>
        <input type="text" value={local.hotkey} onChange={(e) => update('hotkey', e.target.value)} style={input} />
        <p style={{ margin: 0, color: '#7a7974', fontSize: '0.75rem' }}>Electron accelerator format, e.g. CommandOrControl+Shift+Space</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <label style={{ fontWeight: 600 }}>Text Insertion Method</label>
        <select value={local.insertionMethod} onChange={(e) => update('insertionMethod', e.target.value as AppSettings['insertionMethod'])} style={input}>
          <option value="clipboard">Clipboard (Ctrl+V) — recommended</option>
          <option value="keyboard">Keyboard simulation — coming soon</option>
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <label style={{ fontWeight: 600 }}>AI Post-Processing Prompt (optional)</label>
        <textarea value={local.aiPostProcessPrompt} onChange={(e) => update('aiPostProcessPrompt', e.target.value)} placeholder="e.g. Fix punctuation and capitalisation." style={{ ...input, minHeight: '4rem', resize: 'vertical' }} />
      </div>

      <button onClick={() => { onSave(local); setSaved(true); setTimeout(() => setSaved(false), 2000); }}
        style={{ padding: '0.625rem 1.25rem', borderRadius: '0.5rem', border: 'none', background: saved ? '#437a22' : '#01696f', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem', transition: 'background 0.3s' }}>
        {saved ? '✓ Saved!' : 'Save Settings'}
      </button>
    </div>
  );
};
