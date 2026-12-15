import { defineConfig } from 'vite';
// GitHub Pages serves the repository root of main as-is, so the built page is committed there:
// `npm run deploy` builds app.html and copies it to index.html, with its bundle in assets/.
// Data and photos stay in public/ and are fetched from there, in development and when deployed.
export default defineConfig({
  base: './',
  publicDir: false,
  build: { chunkSizeWarningLimit: 1500, rollupOptions: { input: 'app.html', output: { entryFileNames: 'assets/app.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } } },
});
