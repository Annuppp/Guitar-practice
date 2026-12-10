import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const apiPort = process.env.VITE_API_PORT || '3101';
const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@shared': path.resolve(root, '../shared'),
    },
  },
  server: {
    fs: {
      allow: [root, path.resolve(root, '..')],
    },
    proxy: {
      '/api': `http://localhost:${apiPort}`,
    },
  },
});
