import { defineConfig } from 'vite';
// Stable file names so a hosted copy can be updated file by file.
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1500, rollupOptions: { output: { entryFileNames: 'assets/app.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } } },
});
