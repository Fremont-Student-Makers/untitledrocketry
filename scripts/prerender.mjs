// Generate the Astro HTML used by the hosting environment's existing Vite build.
// Native Astro development and production builds work without this bridge.
import { build } from 'astro';
import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const output = new URL('.astro-prerender/', root);
try {
  await build({ root: fileURLToPath(root), outDir: fileURLToPath(output), logLevel: 'warn' });
  const html = await readFile(new URL('index.html', output), 'utf8');
  // Astro owns the document and server-rendered content. The host bundles the
  // shared hydration entry and styles itself, so omit Astro's bundled assets.
  // Preserve the tiny pre-paint theme script and JSON-LD. Remove Astro's
  // bundled assets because this host builds and inlines the shared entry itself.
  const shell = html
    .replace(/<script\b(?![^>]*data-keep)[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<link\b[^>]*(?:rel="stylesheet"|href="\/_astro\/)[^>]*>/gi, '')
    .replace('</body>', '<script type="module" src="/src/main.tsx"></script></body>');
  await writeFile(new URL('index.html', root), '<!-- Pre-rendered with Astro. Source: src/pages/index.astro -->\n'+shell);
  console.log('Astro field guide pre-rendered into index.html.');
} finally {
  await rm(output, { recursive: true, force: true });
}
