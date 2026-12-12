import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// `npm run build:artifact` builds a relative-path, hash-routed bundle
// that works when hosted from any sub-path (e.g. a static preview).
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  base: mode === 'artifact' ? './' : '/',
  server: { port: 5173, open: true },
  build: { chunkSizeWarningLimit: 1000 },
}));
