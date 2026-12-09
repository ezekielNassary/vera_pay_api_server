import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Dev only: lets the status pill talk to the local API without CORS noise.
      '/api-status': {
        target: 'http://127.0.0.1:3100',
        changeOrigin: true,
        rewrite: () => '/health/ready',
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2020',
    assetsInlineLimit: 4096,
  },
});
