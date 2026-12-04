import React, { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, LogOut, Mail, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onToast: (message: string) => void;
}

type AuthTab = 'signin' | 'signup' | 'forgot';

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onToast }) => {
  const {
    configured,
    user,
    profile,
    roles,
    isRecoveryMode,
    clearRecoveryMode,
    signIn,
    signUp,
    resendVerification,
    sendPasswordReset,
    updatePassword,
    updateProfile,
    signOut,
  } = useAuth();

  const [tab, setTab] = useState<AuthTab>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(null);

  // Profile edit state
  const [editName, setEditName] = useState('');
  const [editYear, setEditYear] = useState('2027');
  const [editOptional, setEditOptional] = useState('');

  useEffect(() => {
    if (profile) {
      setEditName(profile.full_name || '');
      setEditYear(String(profile.target_exam_year ?? 2027));
      setEditOptional(profile.optional_subject ?? '');
    }
  }, [profile]);

  if (!isOpen && !isRecoveryMode) return null;

  const handleClose = () => {
    setError(null);
    setInfo(null);
    if (isRecoveryMode) clearRecoveryMode();
    onClose();
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    const res = await signIn(email, password);
    setBusy(false);
    if (res.error) {
      setError(res.error);
    } else {
      onToast('Signed in to Sankalp IAS Cloud.');
      handleClose();
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    setError(null);
    setInfo(null);
    const res = await signUp(email, password, fullName);
    setBusy(false);
    if (res.error) {
      setError(res.error);
    } else if (res.needsVerification) {
      setPendingVerifyEmail(email.trim());
      setInfo('Verification email sent! Confirm your inbox link before signing in.');
    } else {
      onToast('Account created and signed in.');
      handleClose();
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await sendPasswordReset(email);
    setBusy(false);
    if (res.error) setError(res.error);
    else setInfo('Password reset link dispatched to your email address.');
  };

  const handleRecoveryUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    setError(null);
    const res = await updatePassword(newPassword);
    setBusy(false);
    if (res.error) setError(res.error);
    else {
      onToast('Password updated successfully.');
      handleClose();
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await updateProfile({
      full_name: editName.trim(),
      target_exam_year: Number(editYear) || 2027,
      optional_subject: editOptional.trim() || null,
    });
    setBusy(false);
    if (res.error) setError(res.error);
    else {
      setInfo('Profile updated.');
      onToast('Student profile saved.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Account & Authentication"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-800 dark:text-indigo-400" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {isRecoveryMode
                ? 'Set New Password'
                : user
                ? 'Aspirant Profile & Cloud Session'
                : 'Sankalp IAS Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close account modal"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!configured && (
          <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3.5 text-xs text-amber-900 dark:text-amber-200 space-y-1">
            <p className="font-semibold">Local Offline Study Mode Active</p>
            <p>
              Set <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to enable cloud login,
              email verification, and cross-device sync. Your local IndexedDB progress remains fully active.
            </p>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {info && (
          <div className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{info}</span>
          </div>
        )}

        {isRecoveryMode ? (
          <form onSubmit={handleRecoveryUpdate} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                New Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white py-2.5 text-sm font-medium disabled:opacity-50"
            >
              {busy ? 'Updating...' : 'Save New Password'}
            </button>
          </form>
        ) : user ? (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Signed in as</span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400">Verified</span>
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{user.email}</p>
              <p className="text-slate-600 dark:text-slate-300">
                Assigned Roles:{' '}
                <strong className="uppercase tracking-wide text-indigo-800 dark:text-indigo-300">
                  {roles.join(', ')}
                </strong>
              </p>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Target Attempt Year
                  </label>
                  <input
                    type="number"
                    min={2025}
                    max={2035}
                    value={editYear}
                    onChange={(e) => setEditYear(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Optional Subject
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. PSIR, Sociology"
                    value={editOptional}
                    onChange={(e) => setEditOptional(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white py-2 text-xs font-medium disabled:opacity-50"
              >
                {busy ? 'Saving...' : 'Update Profile'}
              </button>
            </form>

            <button
              type="button"
              onClick={async () => {
                await signOut();
                onToast('Signed out securely.');
                handleClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 py-2 text-xs font-medium hover:bg-rose-50 dark:hover:bg-rose-950/30"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Secure Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setTab('signin');
                  setError(null);
                }}
                className={`py-1.5 rounded-md transition-colors ${
                  tab === 'signin'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('signup');
                  setError(null);
                }}
                className={`py-1.5 rounded-md transition-colors ${
                  tab === 'signup'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('forgot');
                  setError(null);
                }}
                className={`py-1.5 rounded-md transition-colors ${
                  tab === 'forgot'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Reset
              </button>
            </div>

            {tab === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="aspirant@example.com"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy || !configured}
                  className="w-full rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white py-2.5 text-sm font-medium disabled:opacity-50"
                >
                  {busy ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            )}

            {tab === 'signup' && (
              <form onSubmit={handleSignUp} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aspirant@example.com"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Password (minimum 8 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy || !configured}
                  className="w-full rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white py-2.5 text-sm font-medium disabled:opacity-50"
                >
                  {busy ? 'Creating Account...' : 'Create Student Account'}
                </button>
                {pendingVerifyEmail && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await resendVerification(pendingVerifyEmail);
                      if (res.error) setError(res.error);
                      else setInfo(`Verification link re-sent to ${pendingVerifyEmail}.`);
                    }}
                    className="w-full text-xs text-indigo-700 dark:text-indigo-400 underline"
                  >
                    Resend verification email
                  </button>
                )}
              </form>
            )}

            {tab === 'forgot' && (
              <form onSubmit={handleForgot} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Registered Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aspirant@example.com"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy || !configured}
                  className="w-full rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white py-2.5 text-sm font-medium disabled:opacity-50"
                >
                  {busy ? 'Sending...' : 'Send Password Reset Link'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
