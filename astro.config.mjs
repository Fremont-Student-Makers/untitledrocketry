import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages serves this repository at the project's custom-domain root,
// so no Astro `base` path is needed.
export default defineConfig({
  site: 'https://untitledrocketry.fremontstudentmakers.org',
  output: 'static',
  compressHTML: true,
  integrations: [react()],
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
