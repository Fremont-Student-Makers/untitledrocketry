import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// Astro provides the initial HTML. The same entry also supports Vite's dev shell.
const root = document.getElementById('root');
if (root) {
  const app = <StrictMode><App /></StrictMode>;
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
