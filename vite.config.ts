import { defineConfig } from 'vite';

// base: "./" es obligatorio para GitHub Pages: publicado en una subcarpeta,
// sin esto la página se ve en blanco (AGENTS.md §5).
export default defineConfig({
  base: './',
});
