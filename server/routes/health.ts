import { Router } from 'express';
import {
  hasGeminiConfig,
  hasSupabaseAdminConfig,
  hasSupabasePublicConfig,
  serverConfig,
} from '../config.ts';
import { getSupabasePublic } from '../lib/supabase.ts';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  let dbReachable = false;
  const pub = getSupabasePublic();
  if (pub) {
    try {
      const { error } = await pub.from('roles').select('id').limit(1);
      dbReachable = !error;
    } catch {
      dbReachable = false;
    }
  }

  res.status(200).json({
    service: 'sankalp-ias-api',
    status: 'ok',
    environment: serverConfig.nodeEnv,
    timestamp: new Date().toISOString(),
    capabilities: {
      supabaseAuthConfigured: hasSupabasePublicConfig(),
      supabaseAdminConfigured: hasSupabaseAdminConfig(),
      databaseReachable: dbReachable,
      aiMainsFeedbackConfigured: hasGeminiConfig(),
    },
  });
});
