import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { serverConfig } from '../config.ts';
import { getSupabaseAdmin, getSupabasePublic } from '../lib/supabase.ts';

export type AppRole = 'student' | 'editor' | 'admin';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  roles: AppRole[];
  accessToken: string;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthenticatedUser;
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Empty Bearer token.' });
    return;
  }

  const publicClient = getSupabasePublic();
  if (!publicClient) {
    res.status(503).json({
      error: 'Supabase authentication is not configured on the backend server.',
    });
    return;
  }

  try {
    const { data, error } = await publicClient.auth.getUser(token);
    if (error || !data?.user) {
      res.status(401).json({ error: 'Invalid or expired session token.' });
      return;
    }

    let roles: AppRole[] = ['student'];
    const admin = getSupabaseAdmin();
    const roleLookupClient = admin ?? publicClient;

    const { data: roleRows } = await roleLookupClient
      .from('user_roles')
      .select('roles(name)')
      .eq('user_id', data.user.id);

    if (Array.isArray(roleRows) && roleRows.length > 0) {
      const resolved = roleRows
        .map((row) => {
          const r = row.roles as { name?: string } | { name?: string }[] | null;
          if (Array.isArray(r)) return r[0]?.name;
          return r?.name;
        })
        .filter((name): name is AppRole =>
          name === 'student' || name === 'editor' || name === 'admin'
        );
      if (resolved.length > 0) {
        roles = Array.from(new Set(resolved));
      }
    }

    req.auth = {
      userId: data.user.id,
      email: data.user.email ?? '',
      roles,
      accessToken: token,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Unable to verify authentication token.' });
  }
}

export function requireRole(...allowedRoles: AppRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.auth) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const permitted = req.auth.roles.some((r) => allowedRoles.includes(r));
    if (!permitted) {
      res.status(403).json({
        error: `Forbidden. Requires one of roles: ${allowedRoles.join(', ')}.`,
      });
      return;
    }
    next();
  };
}

export function requireCronSecret(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const configured = serverConfig.cronSecret;
  if (!configured) {
    res.status(503).json({ error: 'CRON_SECRET is not configured on the server.' });
    return;
  }

  const provided = String(req.headers['x-cron-secret'] || '');
  const a = Buffer.from(configured, 'utf8');
  const b = Buffer.from(provided, 'utf8');

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(401).json({ error: 'Unauthorized scheduler request.' });
    return;
  }
  next();
}
