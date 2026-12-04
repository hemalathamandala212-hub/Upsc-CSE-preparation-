import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Calendar,
  Check,
  Flame,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  DailyActivityEntry,
  MilestoneBadge,
  QuizAttempt,
  RevisionTask,
  StudyGoalConfig,
  SubjectId,
} from '../types/upsc';
import type {
  HeatmapCell,
  StreakStats,
  SyllabusReadinessSummary,
} from '../utils/gamification';
import { validateRevisionTaskInput } from '../utils/examEngine';
import { BadgeMedallion } from './BadgeMedallion';

interface DashboardViewProps {
  todayKey: string;
  goalConfig: StudyGoalConfig;
  todayEntry: DailyActivityEntry;
  streakStats: StreakStats;
  heatmapGrid: HeatmapCell[][];
  badges: MilestoneBadge[];
  readiness: SyllabusReadinessSummary;
  attempts: QuizAttempt[];
  revisionTasks: RevisionTask[];
  onLogStudySession: (minutes: number) => void;
  onAddRevisionTask: (task: {
    title: string;
    subject: SubjectId;
    priority: 'high' | 'medium' | 'low';
    dueDate: string;
  }) => void;
  onToggleRevisionTask: (id: string) => void;
  onDeleteRevisionTask: (id: string) => void;
  onNavigate: (view: 'affairs' | 'practice' | 'library' | 'forum') => void;
  onOpenSettings: () => void;
}

const SUBJECT_OPTIONS: SubjectId[] = [
  'Polity',
  'History',
  'Economy',
  'Geography',
  'Environment',
  'Science & Tech',
  'Ethics',
  'CSAT',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  todayKey,
  goalConfig,
  todayEntry,
  streakStats,
  heatmapGrid,
  badges,
  readiness,
  attempts,
  revisionTasks,
  onLogStudySession,
  onAddRevisionTask,
  onToggleRevisionTask,
  onDeleteRevisionTask,
  onNavigate,
  onOpenSettings,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'in_progress'>('all');
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(() => {
    const lastCol = heatmapGrid[heatmapGrid.length - 1];
    return lastCol ? lastCol[lastCol.length - 1] : null;
  });

  // Revision Planner Form State
  const [revTitle, setRevTitle] = useState('');
  const [revSubject, setRevSubject] = useState<SubjectId>('Polity');
  const [revPriority, setRevPriority] = useState<'high' | 'medium' | 'low'>('high');
  const [revDueDate, setRevDueDate] = useState(todayKey);
  const [revError, setRevError] = useState<string | null>(null);
  const [revFilter, setRevFilter] = useState<'pending' | 'all'>('pending');

  const dailyCompositePct = useMemo(() => {
    const minP = Math.min(1, todayEntry.studyMinutes / Math.max(1, goalConfig.dailyMinutesTarget));
    const mcqP = Math.min(1, todayEntry.mcqsSolved / Math.max(1, goalConfig.dailyMcqsTarget));
    const briefP = Math.min(1, todayEntry.briefsRead / Math.max(1, goalConfig.dailyBriefsTarget));
    return Math.round(((minP + mcqP + briefP) / 3) * 100);
  }, [todayEntry, goalConfig]);

  const filteredBadges = useMemo(() => {
    if (badgeFilter === 'unlocked') return badges.filter((b) => b.unlocked);
    if (badgeFilter === 'in_progress') return badges.filter((b) => !b.unlocked);
    return badges;
  }, [badges, badgeFilter]);

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const visibleRevisionTasks = useMemo(() => {
    const list =
      revFilter === 'pending'
        ? revisionTasks.filter((t) => !t.completed)
        : revisionTasks;
    return [...list].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [revisionTasks, revFilter]);

  const handleRevisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateRevisionTaskInput({
      title: revTitle,
      subject: revSubject,
      dueDate: revDueDate,
    });
    if (err) {
      setRevError(err);
      return;
    }
    setRevError(null);
    onAddRevisionTask({
      title: revTitle.trim(),
      subject: revSubject,
      priority: revPriority,
      dueDate: revDueDate,
    });
    setRevTitle('');
  };

  const intensityClass = (level: 0 | 1 | 2 | 3) => {
    switch (level) {
      case 0:
        return 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/70';
      case 1:
        return 'bg-indigo-200 dark:bg-indigo-900/70 border-indigo-300 dark:border-indigo-700';
      case 2:
        return 'bg-indigo-500 dark:bg-indigo-600 border-indigo-600 dark:border-indigo-500';
      case 3:
        return 'bg-indigo-800 dark:bg-indigo-400 border-indigo-900 dark:border-indigo-300';
    }
  };

  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (dailyCompositePct / 100) * ringCircumference;

  return (
    <div className="space-y-8">
      {/* Editorial Hero & Exam Goal Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {goalConfig.targetExamName} · <span className="font-mono-tabular">{readiness.daysUntilExam}</span> days remaining
              </p>
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline min-h-[36px]"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Goals &amp; Push Alerts ({goalConfig.reminderTime})</span>
              </button>
            </div>

            <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Steady daily preparation toward Civil Services mastery
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Your syllabus readiness stands at{' '}
              <strong className="font-mono-tabular text-slate-900 dark:text-slate-100">
                {readiness.overallReadinessPct}%
              </strong>{' '}
              across GS modules and mock assessments. Next focus:{' '}
              <span className="text-slate-900 dark:text-slate-100 font-medium">
                {readiness.nextBestAction.title}
              </span>{' '}
              ({readiness.nextBestAction.reason}).
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(readiness.nextBestAction.targetView)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-sm font-medium hover:bg-indigo-900 dark:hover:bg-indigo-400 transition-colors min-h-[44px]"
              >
                <span>Resume {readiness.nextBestAction.subject}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onLogStudySession(30)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>Log +30m Study</span>
              </button>
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400">
              {unlockedCount}/{badges.length} Milestones Unlocked ·{' '}
              <span className="font-mono-tabular">{attempts.length}</span> Tests Completed
            </div>
          </div>
        </div>

        {/* Daily Consistency Ring & Study Desk Visual */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
          <div className="relative h-32 w-full bg-slate-100 dark:bg-slate-800 shrink-0">
            {!heroImgFailed ? (
              <img
                src="./src/assets/images/upsc_study_desk_1796354785943.jpg"
                alt="Sunlit UPSC study desk with constitutional volume"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-indigo-950 via-slate-900 to-amber-900/40 flex items-end p-4">
                <span className="text-xs font-medium text-slate-200">
                  Sankalp Study Workspace
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent flex items-end p-4">
              <p className="text-xs font-medium text-white">
                Daily Consistency Target · {todayKey}
              </p>
            </div>
          </div>

          <div className="p-5 flex-1 flex items-center gap-5">
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  strokeWidth="8"
                  fill="none"
                  className="stroke-slate-200 dark:stroke-slate-800"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="stroke-indigo-700 dark:stroke-indigo-400 transition-all duration-300"
                />
              </svg>
              <span className="absolute text-lg font-semibold font-mono-tabular text-slate-900 dark:text-slate-100">
                {dailyCompositePct}%
              </span>
            </div>

            <div className="flex-1 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Study Time</span>
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                  {todayEntry.studyMinutes} / {goalConfig.dailyMinutesTarget}m
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">MCQs Solved</span>
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                  {todayEntry.mcqsSolved} / {goalConfig.dailyMcqsTarget}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Briefs Read</span>
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                  {todayEntry.briefsRead} / {goalConfig.dailyBriefsTarget}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gamification: Visual Streak Tracker & 24-Week Consistency Heatmap */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              Consistency Streak &amp; 24-Week Study Log
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Earn 1 Streak Freeze Shield for every 7 consecutive study days · Shields protect a single missed day
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-6">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Current Streak</span>
              </div>
              <p
                data-testid="current-streak-value"
                className="mt-1 text-xl font-semibold font-mono-tabular text-slate-900 dark:text-slate-100"
              >
                {streakStats.currentStreak}d
              </p>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Longest Streak</div>
              <p className="mt-1 text-xl font-semibold font-mono-tabular text-slate-900 dark:text-slate-100">
                {streakStats.longestStreak}d
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-700 dark:text-indigo-400" />
                <span>Freeze Shields</span>
              </div>
              <p className="mt-1 text-xl font-semibold font-mono-tabular text-slate-900 dark:text-slate-100">
                {streakStats.freezeShieldsRemaining}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="overflow-x-auto pb-2 flex-1">
            <div className="inline-flex items-start gap-2.5">
              <div
                className="flex flex-col justify-between text-[10px] text-slate-400 dark:text-slate-500 py-0.5 select-none h-[160px] sm:h-[188px]"
                aria-hidden="true"
              >
                <span>Mon</span>
                <span>Wed</span>
                <span>Fri</span>
                <span>Sun</span>
              </div>
              <div className="inline-flex gap-1.5" role="grid" aria-label="24-week consistency heatmap">
                {heatmapGrid.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-1.5" role="row">
                    {week.map((cell) => (
                      <button
                        key={cell.dateKey}
                        type="button"
                        onClick={() => setSelectedCell(cell)}
                        onFocus={() => setSelectedCell(cell)}
                        aria-label={`${cell.label}: ${cell.studyMinutes} minutes, ${cell.mcqsSolved} MCQs`}
                        className={`w-4.5 h-4.5 sm:w-5.5 sm:h-5.5 rounded-sm border transition-transform focus-visible:outline-2 focus-visible:outline-indigo-600 ${intensityClass(
                          cell.intensity
                        )} ${
                          selectedCell?.dateKey === cell.dateKey
                            ? 'ring-2 ring-amber-500 ring-offset-1 dark:ring-offset-slate-900'
                            : ''
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="xl:w-72 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 text-xs space-y-2 shrink-0">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span>{selectedCell?.label ?? 'Today'}</span>
              <span className="font-mono-tabular">{selectedCell?.dateKey}</span>
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {selectedCell && selectedCell.studyMinutes > 0
                ? `${selectedCell.studyMinutes} mins focused study`
                : 'No study logged on this day'}
            </p>
            <p className="text-slate-600 dark:text-slate-300 font-mono-tabular">
              {selectedCell?.mcqsSolved ?? 0} MCQs · {selectedCell?.briefsRead ?? 0} Briefs ·{' '}
              {selectedCell?.chaptersCompleted ?? 0} Chapters
            </p>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Less</span>
              <span className="w-3 h-3 rounded-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
              <span className="w-3 h-3 rounded-xs bg-indigo-200 dark:bg-indigo-900" />
              <span className="w-3 h-3 rounded-xs bg-indigo-500" />
              <span className="w-3 h-3 rounded-xs bg-indigo-800 dark:bg-indigo-400" />
              <span>Deep Focus</span>
            </div>
          </div>
        </div>
      </section>

      {/* Gamification: Milestone Badges for Completing Study Modules & Consistency */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              Milestone Badges
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {unlockedCount} of {badges.length} unlocked · Awarded automatically upon module mastery and test completion
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 self-start">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'unlocked', label: 'Unlocked' },
                { id: 'in_progress', label: 'In Progress' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBadgeFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
                  badgeFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredBadges.map((badge) => (
            <div
              key={badge.id}
              data-testid={`milestone-${badge.id}`}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 bg-slate-50/50 dark:bg-slate-950/40"
            >
              <div className="flex items-start gap-3">
                <BadgeMedallion badgeId={badge.id} unlocked={badge.unlocked} />
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {badge.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                    {badge.subtitle}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span
                    className={
                      badge.unlocked
                        ? 'font-medium text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    {badge.unlocked ? `Unlocked · ${badge.unlockedAt}` : badge.criteriaLabel}
                  </span>
                  <span className="font-mono-tabular text-slate-600 dark:text-slate-300">
                    {badge.progressPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      badge.unlocked
                        ? 'bg-emerald-600 dark:bg-emerald-500'
                        : 'bg-indigo-700 dark:bg-indigo-400'
                    }`}
                    style={{ width: `${badge.progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Grid: Subject Readiness + Spaced-Repetition Revision Planner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Syllabus Readiness & Recent Mock History */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              GS Syllabus Readiness
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Weighted by textbook module completion and mock accuracy
            </p>

            <div className="mt-5 space-y-3.5">
              {readiness.subjects.map((item) => (
                <div key={item.subject}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {item.subject}
                    </span>
                    <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                      {item.chaptersCompleted}/{item.totalChapters} ch · {item.readinessPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-800 dark:bg-indigo-400"
                      style={{ width: `${item.readinessPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Recent Test Scores
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('practice')}
                className="text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline"
              >
                Open Mock Arena
              </button>
            </div>
            <div className="space-y-2.5">
              {attempts.slice(0, 3).map((att) => (
                <div
                  key={att.attemptId}
                  className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-slate-100 dark:border-slate-800 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {att.testTitle}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {att.mode === 'mock' ? 'Timed Mock' : 'Subject Quiz'} · {att.accuracyPct}% accuracy
                    </p>
                  </div>
                  <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                    {att.score}/{att.maxMarks}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Spaced-Repetition Revision Planner */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                Spaced-Repetition Revision Planner
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Completing a cycle schedules the next recall at 1 · 3 · 7 · 21 day intervals
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 self-start">
              <button
                type="button"
                onClick={() => setRevFilter('pending')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium min-h-[36px] ${
                  revFilter === 'pending'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Due Queue
              </button>
              <button
                type="button"
                onClick={() => setRevFilter('all')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium min-h-[36px] ${
                  revFilter === 'all'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                All Tasks
              </button>
            </div>
          </div>

          <form onSubmit={handleRevisionSubmit} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-5">
                <label htmlFor="rev-title-input" className="sr-only">
                  Revision topic title
                </label>
                <input
                  id="rev-title-input"
                  type="text"
                  placeholder="Add topic to revise (e.g. Writ Jurisdiction)..."
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 min-h-[42px]"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="rev-subject-select" className="sr-only">
                  Subject
                </label>
                <select
                  id="rev-subject-select"
                  value={revSubject}
                  onChange={(e) => setRevSubject(e.target.value as SubjectId)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 min-h-[42px]"
                >
                  {SUBJECT_OPTIONS.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="rev-priority-select" className="sr-only">
                  Priority
                </label>
                <select
                  id="rev-priority-select"
                  value={revPriority}
                  onChange={(e) =>
                    setRevPriority(e.target.value as 'high' | 'medium' | 'low')
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 min-h-[42px]"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="rev-date-input" className="sr-only">
                  Due date
                </label>
                <input
                  id="rev-date-input"
                  type="date"
                  value={revDueDate}
                  onChange={(e) => setRevDueDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs font-mono-tabular text-slate-900 dark:text-slate-100 min-h-[42px]"
                />
              </div>
            </div>

            {revError && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {revError}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors min-h-[40px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Revision Task</span>
              </button>
            </div>
          </form>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {visibleRevisionTasks.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                All scheduled revisions are cleared. Add a new topic above to stay ahead.
              </div>
            ) : (
              visibleRevisionTasks.map((task) => (
                <div
                  key={task.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleRevisionTask(task.id)}
                      aria-label={`Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`}
                      className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        task.completed
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-600 hover:border-indigo-600'
                      }`}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5" />}
                    </button>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span>{task.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{task.priority} priority</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono-tabular">
                          <Calendar className="w-3 h-3" />
                          {task.dueDate}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Cycle {task.intervalDay}d</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteRevisionTask(task.id)}
                    aria-label={`Delete "${task.title}"`}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 min-h-[40px] min-w-[40px] flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
