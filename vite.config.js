import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' => caminhos relativos, como no app original (funciona em qualquer subpasta, ex.: GitHub Pages)
export default defineConfig({
  base: './',
  plugins: [react()],
});
