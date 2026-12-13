// Regenera sitio/app.min.js y sitio/styles.min.css a partir de js/ y css/.
// Uso: npm install (una vez) y luego npm run build
import { build } from 'esbuild';
import { PurgeCSS } from 'purgecss';
import { writeFileSync, mkdirSync } from 'node:fs';

await build({
  entryPoints: ['js/main.js'], bundle: true, minify: true,
  format: 'iife', target: 'es2020', outfile: '../sitio/app.min.js', logLevel: 'warning',
});

const [purged] = await new PurgeCSS().purge({
  content: ['../sitio/index.html', 'js/*.js'],
  css: ['css/todo.css'],
  keyframes: true, fontFace: false, variables: false,
  safelist: {
    standard: [/^is-/, /^m-/, /^mo-/, /^scroll-reveal/, /^nav-/, /^hero--/, 'sr-only'],
    greedy: [/data-/, /aria-/, /\[hidden\]/, /::backdrop/, /\[open\]/],
  },
  defaultExtractor: c => c.match(/[\w-/:%.@]+(?<!:)/g) || [],
});
mkdirSync('purged', { recursive: true });
writeFileSync('purged/all.css', purged.css);
await build({ entryPoints: ['purged/all.css'], minify: true, outfile: '../sitio/styles.min.css', logLevel: 'warning' });
console.log('Listo: app.min.js y styles.min.css actualizados.');
