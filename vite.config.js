import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps asset paths relative, so the same build works on Vercel,
// GitHub Pages under /<repo>/, or any custom domain.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'es2019', assetsInlineLimit: 0, chunkSizeWarningLimit: 900, rollupOptions: { input: { main: 'index.html', reception: 'reception.html' } } },
});
