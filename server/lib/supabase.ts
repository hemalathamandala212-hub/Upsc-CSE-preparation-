import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { hasSupabaseAdminConfig, hasSupabasePublicConfig, serverConfig } from '../config.ts';

let adminClient: SupabaseClient | null = null;
let publicClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!hasSupabaseAdminConfig()) return null;
  if (!adminClient) {
    adminClient = createClient(serverConfig.supabaseUrl, serverConfig.supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return adminClient;
}

export function getSupabasePublic(): SupabaseClient | null {
  if (!hasSupabasePublicConfig()) return null;
  if (!publicClient) {
    publicClient = createClient(serverConfig.supabaseUrl, serverConfig.supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return publicClient;
}

export function createUserSupabaseClient(accessToken: string): SupabaseClient | null {
  if (!hasSupabasePublicConfig()) return null;
  return createClient(serverConfig.supabaseUrl, serverConfig.supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
