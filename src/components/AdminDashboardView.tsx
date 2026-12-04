import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  FileUp,
  Lock,
  Newspaper,
  ShieldAlert,
  Upload,
  Users,
} from 'lucide-react';
import { useAuth, type UserRole } from '../contexts/AuthContext';
import { apiRequest } from '../lib/apiClient';

interface AdminDashboardViewProps {
  onToast: (message: string) => void;
  onOpenAuth: () => void;
}

interface AdminAnalytics {
  counts: {
    users: number;
    questions: number;
    officialPyqs: number;
    currentAffairs: number;
    testAttempts: number;
    mainsSubmissions: number;
  };
}

interface AdminUserRow {
  id: string;
  email: string;
  full_name: string;
  account_status: string;
  user_roles?: Array<{ roles?: { name?: UserRole } | null }>;
}

interface AuditLogRow {
  id: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  created_at: string;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onToast,
  onOpenAuth,
}) => {
  const { session, user, roles, isAdmin, isEditorOrAdmin } = useAuth();
  const [section, setSection] = useState<'overview' | 'import' | 'affairs' | 'users' | 'audit'>(
    'overview'
  );
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [usersList, setUsersList] = useState<AdminUserRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);

  // Bulk JSON/CSV Import State
  const [importJsonText, setImportJsonText] = useState(
    JSON.stringify(
      [
        {
          subject_id: '00000000-0000-0000-0000-000000000001',
          exam_track: 'prelims_gs',
          difficulty: 'medium',
          content_origin: 'original_practice',
          prompt: 'Sample question prompt for validation preview...',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correct_index: 0,
          explanation_text: 'Clear textbook-referenced explanation.',
          status: 'draft',
        },
      ],
      null,
      2
    )
  );
  const [importPreviewCount, setImportPreviewCount] = useState<number | null>(null);
  const [importValidationMsg, setImportValidationMsg] = useState<string | null>(null);

  // Current Affairs Publisher State
  const [caTitle, setCaTitle] = useState('');
  const [caSlug, setCaSlug] = useState('');
  const [caDate, setCaDate] = useState(new Date().toISOString().slice(0, 10));
  const [caCategory, setCaCategory] = useState('National Affairs');
  const [caPaper, setCaPaper] = useState('GS-II');
  const [caSubjectId, setCaSubjectId] = useState('');
  const [caSourceName, setCaSourceName] = useState('PIB');
  const [caSourceUrl, setCaSourceUrl] = useState('https://pib.gov.in/');
  const [caSyllabus, setCaSyllabus] = useState('');
  const [caSummary, setCaSummary] = useState('');
  const [caStatus, setCaStatus] = useState<'draft' | 'scheduled' | 'published'>('draft');
  const [caScheduledFor, setCaScheduledFor] = useState('');

  const loadAdminData = useCallback(async () => {
    if (!session?.access_token || !isEditorOrAdmin) return;
    setApiError(null);
    try {
      const a = await apiRequest<AdminAnalytics>('/api/v1/admin/analytics', {
        accessToken: session.access_token,
      });
      setAnalytics(a);
      if (isAdmin) {
        const [u, l] = await Promise.all([
          apiRequest<{ users: AdminUserRow[] }>('/api/v1/admin/users', {
            accessToken: session.access_token,
          }),
          apiRequest<{ logs: AuditLogRow[] }>('/api/v1/admin/audit-logs', {
            accessToken: session.access_token,
          }),
        ]);
        setUsersList(u.users);
        setAuditLogs(l.logs);
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Unable to reach admin backend API.');
    }
  }, [session?.access_token, isEditorOrAdmin, isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  if (!user || !isEditorOrAdmin) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 max-w-xl mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Administrator &amp; Content Editor Workspace
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {!user
            ? 'Please sign in with an authorized Content Editor or Administrator account.'
            : `Your current role (${roles.join(', ')}) does not have editorial or administrative permissions.`}
        </p>
        {!user && (
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-4 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-sm font-medium"
          >
            Sign In to Continue
          </button>
        )}
      </div>
    );
  }

  const handleValidatePreview = () => {
    try {
      const parsed = JSON.parse(importJsonText);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setImportValidationMsg('JSON must be a non-empty array of question objects.');
        setImportPreviewCount(null);
        return;
      }
      for (const [idx, item] of parsed.entries()) {
        if (!item.prompt || !Array.isArray(item.options) || item.options.length < 4) {
          setImportValidationMsg(`Item #${idx + 1} is missing prompt or 4+ options.`);
          setImportPreviewCount(null);
          return;
        }
      }
      setImportPreviewCount(parsed.length);
      setImportValidationMsg(`Validated ${parsed.length} question(s) ready for server import.`);
    } catch {
      setImportValidationMsg('Invalid JSON syntax. Please check brackets and commas.');
      setImportPreviewCount(null);
    }
  };

  const handleExecuteImport = async () => {
    if (!session?.access_token) return;
    try {
      const parsed = JSON.parse(importJsonText);
      const res = await apiRequest<{ importedCount: number }>('/api/v1/admin/questions/import', {
        method: 'POST',
        body: { questions: parsed },
        accessToken: session.access_token,
      });
      onToast(`Imported ${res.importedCount} validated question(s).`);
      void loadAdminData();
    } catch (err) {
      setImportValidationMsg(err instanceof Error ? err.message : 'Import failed.');
    }
  };

  const handlePublishCurrentAffair = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.access_token) return;
    try {
      await apiRequest('/api/v1/admin/current-affairs', {
        method: 'POST',
        accessToken: session.access_token,
        body: {
          slug: caSlug.trim(),
          publication_date: caDate,
          title: caTitle.trim(),
          category: caCategory,
          gs_paper: caPaper,
          subject_id: caSubjectId.trim(),
          source_name: caSourceName.trim(),
          source_url: caSourceUrl.trim(),
          syllabus_mapping: caSyllabus.trim(),
          simple_explanation: caSummary.trim(),
          background: caSummary.trim(),
          significance: caSummary.trim(),
          challenges: 'Regulatory and implementation coordination.',
          government_measures: 'Active statutory and mission-mode oversight.',
          way_forward: 'Evidence-based monitoring and institutional capacity.',
          prelims_facts: ['Verified editorial summary item'],
          mains_questions: [`Analyze the implications of ${caTitle.trim()} for India.`],
          status: caStatus,
          scheduled_for:
            caStatus === 'scheduled' && caScheduledFor
              ? new Date(caScheduledFor).toISOString()
              : null,
        },
      });
      onToast(`Current affair saved with status: ${caStatus}.`);
      setCaTitle('');
      setCaSlug('');
      setCaSummary('');
      void loadAdminData();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to publish current affair.');
    }
  };

  const handleRoleChange = async (userId: string, nextRole: UserRole) => {
    if (!session?.access_token) return;
    try {
      await apiRequest(`/api/v1/admin/users/${userId}/roles`, {
        method: 'PATCH',
        accessToken: session.access_token,
        body: { roles: [nextRole] },
      });
      onToast(`Updated user role to ${nextRole}.`);
      void loadAdminData();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to update user role.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            Admin &amp; Editorial Control Panel
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Signed in as {user.email} · Roles: {roles.join(', ')}
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs font-medium">
          {(
            [
              ['overview', 'Analytics'],
              ['import', 'Bulk Question Import'],
              ['affairs', 'Publish Current Affairs'],
              ...(isAdmin
                ? ([
                    ['users', 'Users & Roles'],
                    ['audit', 'Audit Logs'],
                  ] as Array<['users' | 'audit', string]>)
                : []),
            ] as Array<['overview' | 'import' | 'affairs' | 'users' | 'audit', string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                section === id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {apiError && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {section === 'overview' && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {(
            [
              { label: 'Registered Users', val: analytics?.counts.users ?? 0, Icon: Users },
              { label: 'Practice Questions', val: analytics?.counts.questions ?? 0, Icon: FileUp },
              { label: 'Official PYQs', val: analytics?.counts.officialPyqs ?? 0, Icon: BarChart3 },
              { label: 'Current Affairs', val: analytics?.counts.currentAffairs ?? 0, Icon: Newspaper },
              { label: 'Test Attempts', val: analytics?.counts.testAttempts ?? 0, Icon: BarChart3 },
              { label: 'Mains Submissions', val: analytics?.counts.mainsSubmissions ?? 0, Icon: Upload },
            ] as Array<{ label: string; val: number; Icon: React.FC<{ className?: string }> }>
          ).map(({ label, val, Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{label}</span>
                <Icon className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />
              </div>
              <p className="mt-2 text-2xl font-semibold font-mono-tabular text-slate-900 dark:text-slate-100">
                {val}
              </p>
            </div>
          ))}
        </div>
      )}

      {section === 'import' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Validated JSON Question Importer
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Preview and schema-validate Prelims/CSAT questions before persisting to PostgreSQL.
            </p>
          </div>
          <textarea
            rows={12}
            value={importJsonText}
            onChange={(e) => setImportJsonText(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs"
          />
          {importValidationMsg && (
            <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
              {importValidationMsg}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleValidatePreview}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
            >
              Validate &amp; Preview
            </button>
            <button
              type="button"
              onClick={handleExecuteImport}
              disabled={!importPreviewCount}
              className="px-4 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium disabled:opacity-50"
            >
              Import Validated Batch
            </button>
          </div>
        </div>
      )}

      {section === 'affairs' && (
        <form
          onSubmit={handlePublishCurrentAffair}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Publish or Schedule Current Affairs Brief
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Article Title"
              value={caTitle}
              onChange={(e) => setCaTitle(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="URL Slug (e.g. 16th-finance-commission)"
              value={caSlug}
              onChange={(e) => setCaSlug(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="date"
              required
              value={caDate}
              onChange={(e) => setCaDate(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <select
              value={caCategory}
              onChange={(e) => setCaCategory(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {[
                'National Affairs',
                'International Relations',
                'Indian Polity',
                'Economy',
                'Government Schemes',
                'Environment',
                'Science & Technology',
                'Reports & Indices',
                'Social Issues',
                'Important Judgments',
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={caPaper}
              onChange={(e) => setCaPaper(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {['Prelims', 'GS-I', 'GS-II', 'GS-III', 'GS-IV'].map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Subject UUID (from public.subjects)"
              value={caSubjectId}
              onChange={(e) => setCaSubjectId(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
            />
            <input
              type="text"
              required
              placeholder="Authoritative Source (e.g. PIB)"
              value={caSourceName}
              onChange={(e) => setCaSourceName(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="url"
              required
              placeholder="https://pib.gov.in/..."
              value={caSourceUrl}
              onChange={(e) => setCaSourceUrl(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <input
            type="text"
            required
            placeholder="UPSC Syllabus Mapping"
            value={caSyllabus}
            onChange={(e) => setCaSyllabus(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <textarea
            rows={4}
            required
            placeholder="Simple English explanation (minimum 20 characters)..."
            value={caSummary}
            onChange={(e) => setCaSummary(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap items-center gap-4">
            <select
              value={caStatus}
              onChange={(e) => setCaStatus(e.target.value as 'draft' | 'scheduled' | 'published')}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="draft">Save as Draft</option>
              <option value="scheduled">Schedule Publication</option>
              <option value="published">Publish Immediately</option>
            </select>
            {caStatus === 'scheduled' && (
              <input
                type="datetime-local"
                required
                value={caScheduledFor}
                onChange={(e) => setCaScheduledFor(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium"
            >
              Save Current Affairs Article
            </button>
          </div>
        </form>
      )}

      {section === 'users' && isAdmin && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 overflow-x-auto">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
            User &amp; Role Management
          </h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 px-3">Email</th>
                <th className="py-2 px-3">Current Role</th>
                <th className="py-2 pl-3">Assign Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {usersList.map((u) => {
                const currentRole =
                  u.user_roles?.[0]?.roles?.name ?? 'student';
                return (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-4 font-medium">{u.full_name}</td>
                    <td className="py-2.5 px-3">{u.email}</td>
                    <td className="py-2.5 px-3 uppercase font-mono">{currentRole}</td>
                    <td className="py-2.5 pl-3">
                      <select
                        value={currentRole}
                        onChange={(e) => void handleRoleChange(u.id, e.target.value as UserRole)}
                        className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1"
                      >
                        <option value="student">Student</option>
                        <option value="editor">Content Editor</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {section === 'audit' && isAdmin && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Security &amp; Publication Audit Logs
          </h2>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-slate-500">No audit entries recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="font-mono font-medium text-indigo-700 dark:text-indigo-300">
                    {log.action} · {log.resource_type}
                  </span>
                  <span className="text-slate-500">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
