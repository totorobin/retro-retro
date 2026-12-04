import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const API_TARGET = process.env.API_URL ?? 'http://localhost:4000';

// Le proxy garde l'API, l'authentification, les fichiers et Socket.io sur la même origine
// (cookies de session et WebSocket sans configuration CORS).
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': API_TARGET,
      '/auth': API_TARGET,
      '/uploads': API_TARGET,
      '/socket.io': { target: API_TARGET, ws: true },
    },
  },
});
