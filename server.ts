import http from 'node:http';
import { createServer as createViteServer } from 'vite';
import { createApiApp } from './server/app.ts';

const PORT = Number(process.env.PORT || 3000);

async function startDevServer() {
  const app = createApiApp({ enableCsp: false, iframePreview: true });
  const httpServer = http.createServer(app);

  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      ws: { server: httpServer },
    },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[sankalp-ias] dev full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startDevServer().catch((err) => {
  console.error('Failed to start Sankalp IAS dev server:', err);
  process.exit(1);
});
