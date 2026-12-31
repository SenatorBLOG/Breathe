// seo/renderPages.mjs
//
// Renders the public pages to plain HTML during the build, so the static files
// carry the whole text of a guide and not just a summary. Search engines and AI
// assistants that do not run JavaScript read exactly what visitors read.
//
// The pages come from the app itself, so the text cannot go out of date.
import { build } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const KEEP = 'h1|h2|h3|p|ul|ol|li|strong|em|a';

/** The <main> of a rendered page, without styling, buttons and pictures. */
export function plainMain(html) {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1];
  if (!main) return '';
  return main
    // An FAQ question is a button inside a heading: keep its words.
    .replace(/<h3\b[^>]*>\s*<button\b[^>]*>([\s\S]*?)<\/button>\s*<\/h3>/g, '<h3>$1</h3>')
    .replace(/<(svg|style|script|button|form|video|canvas|select|textarea)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<a\b[^>]*?\shref="([^"]*)"[^>]*>/g, '<a href="$1">')
    .replace(new RegExp(`<(?!/|(?:a|br)\\b)(${KEEP})\\b[^>]*>`, 'g'), '<$1>')
    .replace(new RegExp(`<(?!/?(?:${KEEP})\\b)[^>]+>`, 'g'), ' ')
    .replace(/\s+/g, ' ')
    .replace(/<(p|h1|h2|h3|li)>\s*<\/\1>/g, '')
    .trim();
}

/** { '/breathing/box-breathing': '<h1>…', '/ru/meditation': '<h1>…' } */
export async function renderPages(routes, root = process.cwd()) {
  const outDir = path.join(root, 'node_modules', '.cache', 'breathe-seo');
  await build({
    root,
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    plugins: [react()],
    resolve: { alias: { '@': path.resolve(root, './src') } },
    // Everything goes into the bundle except React, which must stay one copy.
    ssr: { noExternal: true, external: ['react', 'react-dom'] },
    build: {
      ssr: 'seo/entry.tsx',
      outDir,
      emptyOutDir: true,
      target: 'node20',
      minify: false,
      rollupOptions: { output: { entryFileNames: 'entry.mjs', chunkFileNames: '[name]-[hash].mjs' } },
    },
  });
  const { renderRoute } = await import(pathToFileURL(path.join(outDir, 'entry.mjs')).href);
  const out = {};
  for (const route of routes) {
    const html = await renderRoute(route);
    if (html) out[route] = plainMain(html);
  }
  return out;
}
