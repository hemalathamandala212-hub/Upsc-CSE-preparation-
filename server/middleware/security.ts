import cors from 'cors';
import rateLimit from 'express-rate-limit';
import type { Request } from 'express';
import { serverConfig } from '../config.ts';
import { getSupabaseAdmin } from '../lib/supabase.ts';

export function buildCorsMiddleware() {
  return cors((req, callback) => {
    const origin = req.headers.origin;
    if (!origin) {
      callback(null, { origin: true });
      return;
    }

    const forwardedHost = Array.isArray(req.headers['x-forwarded-host'])
      ? req.headers['x-forwarded-host'][0]
      : req.headers['x-forwarded-host'];
    const requestHost = (forwardedHost || req.headers.host || '').split(',')[0].trim();

    let isSameOrigin = false;
    try {
      const originHost = new URL(origin).host;
      isSameOrigin = Boolean(requestHost && originHost === requestHost);
    } catch {
      isSameOrigin = false;
    }

    const allowed =
      isSameOrigin ||
      serverConfig.corsOrigins.includes(origin) ||
      (serverConfig.nodeEnv !== 'production' &&
        (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')));

    if (allowed) {
      callback(null, {
        origin: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Cron-Secret'],
        credentials: false,
        maxAge: 600,
      });
      return;
    }

    callback(new Error('CORS origin not allowed'));
  });
}

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down and try again shortly.' },
});

export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'AI feedback rate limit reached. Please try again in a few minutes.' },
});

export const adminRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Admin API rate limit reached.' },
});

export async function writeAuditLog(params: {
  actorId: string | null;
  action: string;
  resourceType: string;
  resourceId?: string;
  req?: Request;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const admin = getSupabaseAdmin();
  if (!admin) return;
  try {
    await admin.from('audit_logs').insert({
      actor_id: params.actorId,
      action: params.action,
      resource_type: params.resourceType,
      resource_id: params.resourceId ?? null,
      ip_address: params.req?.ip ?? null,
      user_agent: params.req?.headers['user-agent'] ?? null,
      metadata: params.metadata ?? {},
    });
  } catch {
    // Do not crash request flow on audit logging failure
  }
}
