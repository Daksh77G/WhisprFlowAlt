# Contributing to WhisperFlow

## Quick Start
```bash
npm install
npm run dev          # Vite + tsc watch
# New terminal:
NODE_ENV=development npm run electron
```

## Adding a New Provider
1. Create `src/main/providers/<name>Provider.ts`
2. Implement `TranscriptionProvider` from `src/shared/types.ts`
3. Add to `src/main/providerRegistry.ts`
4. Extend `ProviderId` in `src/shared/types.ts`
5. Write tests in `tests/providers/<name>Provider.test.ts`

## Key Architecture Decisions
| Decision | Reason |
|---|---|
| MediaRecorder in Renderer | getUserMedia is a browser-only API |
| Clipboard insertion first | Zero native binaries on all platforms |
| Toggle-to-talk | globalShortcut fires keydown only, no keyup |
| contextBridge preload | Security — Renderer can't call raw Electron APIs |
| Single ipcHandlers.ts | Full IPC surface auditable in one file |

## Implementing Hold-to-Talk
Use `uiohook-napi` for key-up events:
```bash
npm install uiohook-napi
```

## Implementing Keyboard Text Insertion
Use `@jitsi/robotjs` (maintained fork):
```bash
npm install @jitsi/robotjs
```
Replace `simulatePaste()` in `textInserter.ts`.
