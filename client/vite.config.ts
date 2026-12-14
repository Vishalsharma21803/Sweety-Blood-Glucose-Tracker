import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

// The server's port comes from the .env file at the repository root.
const { PORT = '3000' } = loadEnv('development', path.resolve(import.meta.dirname, '..'), 'PORT');

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Same origin as in production, so the login cookie works the same way.
    proxy: { '/api': `http://localhost:${PORT}` },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
  },
});
