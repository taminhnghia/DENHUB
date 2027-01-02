import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const CHUNK_RELOAD_FLAG = 'denhub_chunk_reload_v7_1';

function isChunkLoadFailure(reason: unknown): boolean {
  const message =
    reason instanceof Error
      ? `${reason.name} ${reason.message}`
      : typeof reason === 'string'
        ? reason
        : '';
  return /ChunkLoadError|Loading chunk \d+ failed|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
    message
  );
}

function recoverFromStaleChunk(): void {
  try {
    if (window.sessionStorage.getItem(CHUNK_RELOAD_FLAG) === '1') {
      return;
    }
    window.sessionStorage.setItem(CHUNK_RELOAD_FLAG, '1');
    window.location.reload();
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  recoverFromStaleChunk();
});

window.addEventListener('unhandledrejection', (event) => {
  if (isChunkLoadFailure(event.reason)) {
    recoverFromStaleChunk();
  }
});

createRoot(document.getElementById('root')!).render(<App />);

