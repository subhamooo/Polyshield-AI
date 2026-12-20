import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: "127.0.0.1",
    proxy: {
      '/api/mern': { target: 'http://127.0.0.1:5000', changeOrigin: true },
      ...(process.env.ENABLE_LEGACY_AI === 'true' ? { '/api/v1': {target:'http://127.0.0.1:8000', changeOrigin:true} } : {}),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
  },
});
