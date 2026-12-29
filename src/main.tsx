import '@fontsource/hanken-grotesk/latin-400.css';
import '@fontsource/hanken-grotesk/latin-500.css';
import '@fontsource/hanken-grotesk/latin-600.css';
import '@fontsource/gemunu-libre/sinhala-500.css';
import '@fontsource/anek-tamil/tamil-500.css';
import './styles/index.css';
import './shared/i18n/setup';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { env } from './config/env';
import { startMotionChoice } from './shared/lib/motionChoice';

async function start() {
  startMotionChoice();
  if (env.useMocks) {
    const { startMockApi } = await import('./mocks/browser');
    await startMockApi();
  }
  const root = document.getElementById('root');
  if (!root) throw new Error('The page has no #root element');
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
