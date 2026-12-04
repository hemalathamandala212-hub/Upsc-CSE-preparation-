import dotenv from 'dotenv';

dotenv.config();

export interface ServerConfig {
  port: number;
  nodeEnv: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseServiceRoleKey: string;
  corsOrigins: string[];
  cronSecret: string;
  geminiApiKey: string;
}

function parseCorsOrigins(raw: string | undefined): string[] {
  if (!raw) return ['http://localhost:3000', 'http://127.0.0.1:3000'];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s !== '*');
}

export const serverConfig: ServerConfig = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  supabaseUrl: (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim(),
  supabaseAnonKey: (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim(),
  supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
  cronSecret: (process.env.CRON_SECRET || '').trim(),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
};

export function hasSupabasePublicConfig(): boolean {
  return Boolean(serverConfig.supabaseUrl && serverConfig.supabaseAnonKey);
}

export function hasSupabaseAdminConfig(): boolean {
  return Boolean(serverConfig.supabaseUrl && serverConfig.supabaseServiceRoleKey);
}

export function hasGeminiConfig(): boolean {
  return Boolean(serverConfig.geminiApiKey);
}
