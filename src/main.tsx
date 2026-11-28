import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import type { Page } from './types';

// Astro renders each route; this entry hydrates the route-specific markup.
const root = document.getElementById('root');
if (root) {
  const route = root.dataset.page;
  const initialPage: Page | 'not-found' =
    route === 'team' || route === 'projects' || route === 'rockets' || route === 'events' || route === 'support' || route === 'not-found'
      ? route
      : 'home';
  const app = <StrictMode><App initialPage={initialPage} /></StrictMode>;
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
