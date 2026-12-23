import { defineConfig } from 'vite';
export default defineConfig({ base: './', root: 'scripts/people', publicDir: false, build: { emptyOutDir: true, rollupOptions: { input: 'scripts/people/preview.html' } } });
