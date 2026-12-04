import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  getAuthRedirectUrl,
  getSupabaseClient,
  isSupabaseConfigured,
} from '../lib/supabaseClient';
import { apiRequest } from '../lib/apiClient';

export type UserRole = 'student' | 'editor' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  target_exam_year: number | null;
  optional_subject: string | null;
  preferred_language: 'en' | 'hi';
  daily_minutes_target: number;
  daily_mcqs_target: number;
  daily_briefs_target: number;
  last_synced_at: string | null;
}

interface AuthContextValue {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  roles: UserRole[];
  isAdmin: boolean;
  isEditorOrAdmin: boolean;
  isRecoveryMode: boolean;
  clearRecoveryMode: () => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ error: string | null; needsVerification: boolean }>;
  resendVerification: (email: string) => Promise<{ error: string | null }>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState<boolean>(configured);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [roles, setRoles] = useState<UserRole[]>(['student']);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);

  const loadProfileAndRoles = useCallback(async (activeSession: Session | null) => {
    if (!activeSession?.access_token) {
      setProfile(null);
      setRoles(['student']);
      return;
    }

    try {
      const me = await apiRequest<{
        user: { id: string; email: string; roles: UserRole[] };
        profile: UserProfile | null;
      }>('/api/v1/auth/me', {
        accessToken: activeSession.access_token,
      });
      setRoles(me.user.roles.length > 0 ? me.user.roles : ['student']);
      setProfile(me.profile);
      return;
    } catch {
      // Fallback directly to Supabase RLS queries if backend API is temporarily offline
      const sb = getSupabaseClient();
      if (!sb) return;
      const [{ data: p }, { data: rRows }] = await Promise.all([
        sb.from('profiles').select('*').eq('id', activeSession.user.id).maybeSingle(),
        sb.from('user_roles').select('roles(name)').eq('user_id', activeSession.user.id),
      ]);
      if (p) setProfile(p as UserProfile);
      if (Array.isArray(rRows) && rRows.length > 0) {
        const parsed = rRows
          .map((row) => {
            const roleObj = row.roles as { name?: string } | { name?: string }[] | null;
            return Array.isArray(roleObj) ? roleObj[0]?.name : roleObj?.name;
          })
          .filter((x): x is UserRole => x === 'student' || x === 'editor' || x === 'admin');
        if (parsed.length > 0) setRoles(Array.from(new Set(parsed)));
      }
    }
  }, []);

  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) {
      setLoading(false);
      return;
    }

    let mounted = true;
    sb.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        await loadProfileAndRoles(data.session);
        if (mounted) setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    const { data: listener } = sb.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryMode(true);
      }
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      void loadProfileAndRoles(nextSession);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfileAndRoles]);

  const signIn = async (email: string, password: string) => {
    const sb = getSupabaseClient();
    if (!sb) return { error: 'Supabase Auth is not configured in environment variables.' };
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    return { error: error ? error.message : null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const sb = getSupabaseClient();
    if (!sb) {
      return {
        error: 'Supabase Auth is not configured in environment variables.',
        needsVerification: false,
      };
    }
    const { data, error } = await sb.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: getAuthRedirectUrl(),
      },
    });
    if (error) return { error: error.message, needsVerification: false };
    return { error: null, needsVerification: !data.session };
  };

  const resendVerification = async (email: string) => {
    const sb = getSupabaseClient();
    if (!sb) return { error: 'Supabase Auth is not configured.' };
    const { error } = await sb.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: getAuthRedirectUrl() },
    });
    return { error: error ? error.message : null };
  };

  const sendPasswordReset = async (email: string) => {
    const sb = getSupabaseClient();
    if (!sb) return { error: 'Supabase Auth is not configured.' };
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: getAuthRedirectUrl(),
    });
    return { error: error ? error.message : null };
  };

  const updatePassword = async (newPassword: string) => {
    const sb = getSupabaseClient();
    if (!sb) return { error: 'Supabase Auth is not configured.' };
    const { error } = await sb.auth.updateUser({ password: newPassword });
    if (!error) setIsRecoveryMode(false);
    return { error: error ? error.message : null };
  };

  const updateProfile = async (patch: Partial<UserProfile>) => {
    if (!session?.access_token) return { error: 'You must be signed in to update your profile.' };
    try {
      const res = await apiRequest<{ profile: UserProfile }>('/api/v1/auth/profile', {
        method: 'PATCH',
        body: patch,
        accessToken: session.access_token,
      });
      setProfile(res.profile);
      return { error: null };
    } catch {
      const sb = getSupabaseClient();
      if (!sb || !user) return { error: 'Unable to reach profile service.' };
      const { data, error } = await sb
        .from('profiles')
        .update(patch)
        .eq('id', user.id)
        .select('*')
        .single();
      if (error) return { error: error.message };
      setProfile(data as UserProfile);
      return { error: null };
    }
  };

  const signOut = async () => {
    const sb = getSupabaseClient();
    if (sb) await sb.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
    setRoles(['student']);
  };

  const refreshProfile = async () => {
    await loadProfileAndRoles(session);
  };

  return (
    <AuthContext.Provider
      value={{
        configured,
        loading,
        session,
        user,
        profile,
        roles,
        isAdmin: roles.includes('admin'),
        isEditorOrAdmin: roles.includes('admin') || roles.includes('editor'),
        isRecoveryMode,
        clearRecoveryMode: () => setIsRecoveryMode(false),
        signIn,
        signUp,
        resendVerification,
        sendPasswordReset,
        updatePassword,
        updateProfile,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
