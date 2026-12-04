import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { apiRateLimiter, buildCorsMiddleware } from './middleware/security.ts';
import { adminRouter } from './routes/admin.ts';
import { authRouter } from './routes/auth.ts';
import { contentRouter } from './routes/content.ts';
import { cronRouter } from './routes/cron.ts';
import { healthRouter } from './routes/health.ts';
import { mainsRouter } from './routes/mains.ts';
import { prelimsRouter } from './routes/prelims.ts';
import { syncRouter } from './routes/sync.ts';

export function createApiApp(options?: { enableCsp?: boolean; iframePreview?: boolean }) {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: options?.enableCsp === false ? false : undefined,
      crossOriginEmbedderPolicy: false,
      frameguard: options?.iframePreview ? false : undefined,
      crossOriginOpenerPolicy: options?.iframePreview ? false : undefined,
      crossOriginResourcePolicy: options?.iframePreview ? false : undefined,
    })
  );
  app.use(express.json({ limit: '2mb' }));

  const corsMiddleware = buildCorsMiddleware();
  app.use('/health', corsMiddleware, healthRouter);
  app.use('/api/v1', corsMiddleware, apiRateLimiter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/prelims', prelimsRouter);
  app.use('/api/v1/mains', mainsRouter);
  app.use('/api/v1/content', contentRouter);
  app.use('/api/v1/sync', syncRouter);
  app.use('/api/v1/admin', adminRouter);
  app.use('/api/v1/cron', cronRouter);

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err.message === 'CORS origin not allowed') {
      res.status(403).json({ error: 'Origin not permitted by CORS policy.' });
      return;
    }
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
