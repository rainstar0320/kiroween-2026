import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { getMarket } from './api/market';

// Serves /api/market in `vite dev` and `vite preview`, same code as the Vercel Function.
function marketApi(): Plugin {
  const handle = async (res: import('node:http').ServerResponse) => {
    try {
      const body = await getMarket();
      res.setHeader('content-type', 'application/json');
      res.setHeader('cache-control', 'no-store');
      res.end(JSON.stringify(body));
    } catch (e) {
      res.statusCode = 502;
      res.end(JSON.stringify({ error: String(e) }));
    }
  };
  return {
    name: 'blood-moon-market-api',
    configureServer(server) {
      server.middlewares.use('/api/market', (_req, res) => void handle(res));
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/market', (_req, res) => void handle(res));
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), marketApi()],
});
