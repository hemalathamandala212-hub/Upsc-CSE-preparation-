import React, { useState } from 'react';
import { Bell, CheckCircle2, Cloud, HardDrive, RefreshCw, X } from 'lucide-react';
import type { StorageSummary, StudyGoalConfig } from '../types/upsc';
import { PWAInstallButton } from './PWAInstallButton';
import {
  dispatchStudyNotification,
  getNotificationPermission,
  requestStudyNotificationPermission,
  type PushPermissionState,
} from '../utils/notifications';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface StudySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  goalConfig: StudyGoalConfig;
  onUpdateGoalConfig: (next: StudyGoalConfig) => void;
  storageSummary: StorageSummary;
  onDownloadAllOffline: () => void;
  onSyncOutbox: () => void;
  onInAppToast: (message: string) => void;
  streakDays: number;
  lastSyncedAt?: string | null;
}

export const StudySettingsModal: React.FC<StudySettingsModalProps> = ({
  isOpen,
  onClose,
  goalConfig,
  onUpdateGoalConfig,
  storageSummary,
  onDownloadAllOffline,
  onSyncOutbox,
  onInAppToast,
  streakDays,
  lastSyncedAt,
}) => {
  const isOnline = useOnlineStatus();
  const [draft, setDraft] = useState<StudyGoalConfig>(goalConfig);
  const [permission, setPermission] = useState<PushPermissionState>(() =>
    getNotificationPermission()
  );
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.dailyMinutesTarget < 15 || draft.dailyMinutesTarget > 720) {
      setFormError('Daily study target must be between 15 and 720 minutes.');
      return;
    }
    if (draft.dailyMcqsTarget < 1 || draft.dailyMcqsTarget > 200) {
      setFormError('Daily MCQ target must be between 1 and 200.');
      return;
    }
    setFormError(null);
    onUpdateGoalConfig(draft);
    onInAppToast('Exam goals and reminder schedule saved offline.');
  };

  const handleEnablePush = async () => {
    const res = await requestStudyNotificationPermission();
    setPermission(res);
    if (res === 'granted') {
      await dispatchStudyNotification(
        'Sankalp IAS Reminders Active',
        `Daily study alert scheduled for ${draft.reminderTime}. Keep your ${streakDays}-day streak alive.`
      );
      onInAppToast('Browser push notifications enabled.');
    } else if (res === 'denied') {
      onInAppToast('Browser permission denied; in-app study alerts remain active.');
    }
  };

  const handleTriggerPreviewReminder = async () => {
    const title = `Keep your ${streakDays}-day UPSC streak intact`;
    const body = `Daily target: ${draft.dailyMinutesTarget}m study & ${draft.dailyMcqsTarget} MCQs. Next reminder set for ${draft.reminderTime}.`;
    const mode = await dispatchStudyNotification(title, body);
    onInAppToast(
      mode === 'native'
        ? 'Push reminder dispatched via Service Worker.'
        : `${title} — ${body}`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="study-hub-modal-title"
    >
      <div className="w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2
              id="study-hub-modal-title"
              className="text-xl font-semibold text-slate-900 dark:text-slate-100"
            >
              Exam Goals, Push Reminders & Offline Sync
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Local-first IndexedDB storage · Automatic background sync
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Goals & Push Notifications Form */}
        <form onSubmit={handleSaveGoals} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="goal-exam-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Target Exam
              </label>
              <input
                id="goal-exam-name"
                type="text"
                value={draft.targetExamName}
                onChange={(e) => setDraft({ ...draft, targetExamName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
            <div>
              <label
                htmlFor="goal-exam-date"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Target Exam Date
              </label>
              <input
                id="goal-exam-date"
                type="date"
                value={draft.targetExamDate}
                onChange={(e) => setDraft({ ...draft, targetExamDate: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="goal-minutes"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Daily Mins
              </label>
              <input
                id="goal-minutes"
                type="number"
                min={15}
                max={720}
                value={draft.dailyMinutesTarget}
                onChange={(e) =>
                  setDraft({ ...draft, dailyMinutesTarget: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono-tabular text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="goal-mcqs"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Daily MCQs
              </label>
              <input
                id="goal-mcqs"
                type="number"
                min={1}
                max={200}
                value={draft.dailyMcqsTarget}
                onChange={(e) =>
                  setDraft({ ...draft, dailyMcqsTarget: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono-tabular text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="goal-reminder-time"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Reminder Time
              </label>
              <input
                id="goal-reminder-time"
                type="time"
                value={draft.reminderTime}
                onChange={(e) => setDraft({ ...draft, reminderTime: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono-tabular text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.reminderEnabled}
                onChange={(e) => setDraft({ ...draft, reminderEnabled: e.target.checked })}
                className="w-4 h-4 rounded accent-indigo-700"
              />
              <span>Daily streak & revision alerts</span>
            </label>

            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-sm font-medium hover:bg-indigo-900 dark:hover:bg-indigo-400 transition-colors min-h-[40px]"
            >
              Save Goals
            </button>
          </div>
        </form>

        {/* Push Notification Controls */}
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Real-Time Push Reminders
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Permission: {permission}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {permission !== 'granted' && permission !== 'unsupported' && (
              <button
                type="button"
                onClick={handleEnablePush}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[40px]"
              >
                Enable Browser Notifications
              </button>
            )}
            <button
              type="button"
              onClick={handleTriggerPreviewReminder}
              className="px-3.5 py-2 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 text-xs font-medium text-indigo-800 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors min-h-[40px]"
            >
              Send Study Reminder Now
            </button>
          </div>
        </div>

        {/* Offline Cache & Sync Queue */}
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-slate-600 dark:text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Offline Cache & Sync Outbox
              </h3>
            </div>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {(storageSummary.usedKb / 1024).toFixed(2)} MB / {storageSummary.quotaMb} MB
            </span>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              Packs cached: <strong className="font-mono-tabular">{storageSummary.downloadedPacksCount}/{storageSummary.totalPacksCount}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Outbox queued: <strong className="font-mono-tabular">{storageSummary.pendingOutboxCount}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>{isOnline ? 'Online' : 'Offline'}</span>
            {lastSyncedAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Last sync: <strong className="font-mono-tabular">{new Date(lastSyncedAt).toLocaleTimeString()}</strong>
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onDownloadAllOffline}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[40px]"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Cache All Study Packs</span>
            </button>

            <button
              type="button"
              onClick={onSyncOutbox}
              disabled={!isOnline || storageSummary.pendingOutboxCount === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[40px]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Outbox</span>
            </button>
          </div>
        </div>

        {/* Cross-platform PWA Install */}
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <Cloud className="w-4 h-4 shrink-0" />
            <span>Cross-platform offline app install</span>
          </div>
          <PWAInstallButton compact />
        </div>
      </div>
    </div>
  );
};
