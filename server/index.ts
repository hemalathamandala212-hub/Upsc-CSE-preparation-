import { createApiApp } from './app.ts';
import { serverConfig } from './config.ts';

const app = createApiApp({ enableCsp: true });

app.listen(serverConfig.port, '0.0.0.0', () => {
  console.log(
    `[sankalp-ias-api] listening on http://0.0.0.0:${serverConfig.port} (${serverConfig.nodeEnv})`
  );
});
