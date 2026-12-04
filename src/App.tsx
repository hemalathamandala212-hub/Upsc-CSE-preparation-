import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  MessageSquare,
  Moon,
  Newspaper,
  Sun,
} from 'lucide-react';
import type {
  DailyActivityEntry,
  ForumThread,
  GSPaper,
  QuizAttempt,
  RevisionTask,
  StorageSummary,
  StudyGoalConfig,
  SubjectId,
  SyncOutboxItem,
} from './types/upsc';
import { getTodayKey } from './data/upscSeedData';
import {
  estimateOfflineStorage,
  loadDatabaseSnapshot,
  persistDatabaseSnapshot,
  type AppDatabaseSnapshot,
} from './utils/offlineDb';
import { advanceRevisionTask } from './utils/examEngine';
import {
  buildHeatmapGrid,
  calculateStreakStats,
  computeSyllabusReadiness,
  evaluateMilestoneBadges,
} from './utils/gamification';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { dispatchStudyNotification } from './utils/notifications';
import { DashboardView } from './components/DashboardView';
import { CurrentAffairsView } from './components/CurrentAffairsView';
import { PracticeView } from './components/PracticeView';
import { LibraryView } from './components/LibraryView';
import { ForumView } from './components/ForumView';
import { StudySettingsModal } from './components/StudySettingsModal';
import { OfflineIndicator } from './components/OfflineIndicator';

type NavTab = 'dashboard' | 'affairs' | 'practice' | 'library' | 'forum';

export default function App() {
  const isOnline = useOnlineStatus();
  const todayKey = useMemo(() => getTodayKey(), []);

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [focusedLibrarySubject, setFocusedLibrarySubject] = useState<SubjectId | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  const [snapshot, setSnapshot] = useState<AppDatabaseSnapshot | null>(null);
  const [storageSummary, setStorageSummary] = useState<StorageSummary>({
    usedKb: 0,
    quotaMb: 250,
    percentUsed: 0,
    downloadedPacksCount: 0,
    totalPacksCount: 0,
    pendingOutboxCount: 0,
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const unlockedBadgeIdsRef = useRef<Set<string> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Load IndexedDB snapshot on mount
  useEffect(() => {
    let mounted = true;
    loadDatabaseSnapshot().then(async (loaded) => {
      if (!mounted) return;
      setSnapshot(loaded);
      const summary = await estimateOfflineStorage(loaded);
      if (mounted) setStorageSummary(summary);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Sync theme class to <html> and localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('sankalp-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('sankalp-theme', 'light');
    }
  }, [darkMode]);

  // Persist snapshot changes & recompute storage estimate
  const updateSnapshot = useCallback(
    (updater: (prev: AppDatabaseSnapshot) => AppDatabaseSnapshot) => {
      setSnapshot((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        void persistDatabaseSnapshot(next).then(async () => {
          const summary = await estimateOfflineStorage(next);
          setStorageSummary(summary);
        });
        return next;
      });
    },
    []
  );

  // Automatic Background Sync flush when coming back online
  const flushOutbox = useCallback(() => {
    updateSnapshot((prev) => {
      const pendingCount = prev.syncOutbox.filter((i) => i.status === 'queued').length;
      if (pendingCount === 0) return prev;

      return {
        ...prev,
        quizAttempts: prev.quizAttempts.map((a) => ({ ...a, syncStatus: 'synced' })),
        forumThreads: prev.forumThreads.map((t) => ({
          ...t,
          syncStatus: 'synced',
          replies: t.replies.map((r) => ({ ...r, syncStatus: 'synced' })),
        })),
        syncOutbox: prev.syncOutbox.map((item) => ({ ...item, status: 'synced' })),
      };
    });
  }, [updateSnapshot]);

  useEffect(() => {
    if (isOnline && snapshot && snapshot.syncOutbox.some((i) => i.status === 'queued')) {
      flushOutbox();
      showToast('Back online — queued offline activity synced.');
    }
  }, [isOnline, snapshot, flushOutbox, showToast]);

  // Derived gamification state
  const todayEntry: DailyActivityEntry = useMemo(() => {
    const found = snapshot?.activityLogs.find((l) => l.dateKey === todayKey);
    return (
      found ?? {
        dateKey: todayKey,
        studyMinutes: 0,
        mcqsSolved: 0,
        briefsRead: 0,
        chaptersCompleted: 0,
        revisionsCleared: 0,
      }
    );
  }, [snapshot, todayKey]);

  const streakStats = useMemo(() => {
    if (!snapshot) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        totalActiveDays: 0,
        freezeShieldsEarned: 0,
        freezeShieldsRemaining: 0,
        todayActive: false,
        streakAtRisk: false,
      };
    }
    return calculateStreakStats(snapshot.activityLogs, todayKey);
  }, [snapshot, todayKey]);

  const heatmapGrid = useMemo(() => {
    if (!snapshot) return [];
    return buildHeatmapGrid(snapshot.activityLogs, todayKey, snapshot.goalConfig, 24);
  }, [snapshot, todayKey]);

  const badges = useMemo(() => {
    if (!snapshot) return [];
    const forumRepliesByMe = snapshot.forumThreads.reduce(
      (acc, t) => acc + t.replies.filter((r) => r.role === 'You').length,
      0
    );
    return evaluateMilestoneBadges({
      modules: snapshot.studyModules,
      attempts: snapshot.quizAttempts,
      pyqs: snapshot.pyqPapers,
      streak: streakStats,
      forumRepliesByMe,
      todayKey,
    });
  }, [snapshot, streakStats, todayKey]);

  // Announce newly unlocked milestone badges
  useEffect(() => {
    if (badges.length === 0) return;
    const currentUnlocked = new Set(badges.filter((b) => b.unlocked).map((b) => b.id));
    if (unlockedBadgeIdsRef.current === null) {
      unlockedBadgeIdsRef.current = currentUnlocked;
      return;
    }
    for (const badge of badges) {
      if (badge.unlocked && !unlockedBadgeIdsRef.current.has(badge.id)) {
        unlockedBadgeIdsRef.current.add(badge.id);
        showToast(`Milestone Unlocked: ${badge.title}`);
        void dispatchStudyNotification(
          `Milestone Unlocked: ${badge.title}`,
          badge.subtitle
        );
      }
    }
  }, [badges, showToast]);

  const readiness = useMemo(() => {
    if (!snapshot) {
      return {
        overallReadinessPct: 0,
        daysUntilExam: 0,
        subjects: [],
        nextBestAction: {
          title: 'Load Curriculum',
          reason: 'Loading study modules',
          targetView: 'library' as const,
          subject: 'Polity' as SubjectId,
        },
      };
    }
    return computeSyllabusReadiness(
      snapshot.studyModules,
      snapshot.quizAttempts,
      todayKey,
      snapshot.goalConfig.targetExamDate
    );
  }, [snapshot, todayKey]);

  // Helper to update today's activity metrics
  const bumpTodayActivity = (
    logs: DailyActivityEntry[],
    delta: Partial<Omit<DailyActivityEntry, 'dateKey'>>
  ): DailyActivityEntry[] => {
    const idx = logs.findIndex((l) => l.dateKey === todayKey);
    const base: DailyActivityEntry =
      idx >= 0
        ? logs[idx]
        : {
            dateKey: todayKey,
            studyMinutes: 0,
            mcqsSolved: 0,
            briefsRead: 0,
            chaptersCompleted: 0,
            revisionsCleared: 0,
          };

    const updated: DailyActivityEntry = {
      ...base,
      studyMinutes: Math.max(0, base.studyMinutes + (delta.studyMinutes ?? 0)),
      mcqsSolved: Math.max(0, base.mcqsSolved + (delta.mcqsSolved ?? 0)),
      briefsRead: Math.max(0, base.briefsRead + (delta.briefsRead ?? 0)),
      chaptersCompleted: Math.max(0, base.chaptersCompleted + (delta.chaptersCompleted ?? 0)),
      revisionsCleared: Math.max(0, base.revisionsCleared + (delta.revisionsCleared ?? 0)),
    };

    if (idx >= 0) {
      return logs.map((l, i) => (i === idx ? updated : l));
    }
    return [...logs, updated];
  };

  const makeOutboxItem = (
    entityType: SyncOutboxItem['entityType'],
    action: string,
    payload: unknown
  ): SyncOutboxItem => ({
    id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    entityType,
    action,
    payload,
    createdAt: new Date().toISOString(),
    retryCount: 0,
    status: isOnline ? 'synced' : 'queued',
  });

  // Handlers
  const handleLogStudySession = (minutes: number) => {
    updateSnapshot((prev) => ({
      ...prev,
      activityLogs: bumpTodayActivity(prev.activityLogs, { studyMinutes: minutes }),
      syncOutbox: [
        ...prev.syncOutbox,
        makeOutboxItem('progress', 'LOG_STUDY_SESSION', { minutes, dateKey: todayKey }),
      ],
    }));
    showToast(`Logged +${minutes} mins of focused study.`);
  };

  const handleAddRevisionTask = (input: {
    title: string;
    subject: SubjectId;
    priority: 'high' | 'medium' | 'low';
    dueDate: string;
  }) => {
    const newTask: RevisionTask = {
      id: `rev-${Date.now()}`,
      title: input.title,
      subject: input.subject,
      priority: input.priority,
      dueDate: input.dueDate,
      intervalDay: 1,
      completed: false,
      updatedAt: new Date().toISOString(),
    };
    updateSnapshot((prev) => ({
      ...prev,
      revisionTasks: [newTask, ...prev.revisionTasks],
      syncOutbox: [
        ...prev.syncOutbox,
        makeOutboxItem('revision_task', 'CREATE', newTask),
      ],
    }));
    showToast('Revision topic added to spaced-repetition queue.');
  };

  const handleToggleRevisionTask = (id: string) => {
    updateSnapshot((prev) => {
      const target = prev.revisionTasks.find((t) => t.id === id);
      if (!target) return prev;
      const completing = !target.completed;
      const nextTasks = prev.revisionTasks.map((t) => {
        if (t.id !== id) return t;
        if (completing) return advanceRevisionTask(t, todayKey);
        return { ...t, completed: false, updatedAt: new Date().toISOString() };
      });
      return {
        ...prev,
        revisionTasks: nextTasks,
        activityLogs: completing
          ? bumpTodayActivity(prev.activityLogs, {
              revisionsCleared: 1,
              studyMinutes: 20,
            })
          : prev.activityLogs,
      };
    });
  };

  const handleDeleteRevisionTask = (id: string) => {
    updateSnapshot((prev) => ({
      ...prev,
      revisionTasks: prev.revisionTasks.filter((t) => t.id !== id),
    }));
  };

  const handleToggleArticleRead = (id: string) => {
    updateSnapshot((prev) => {
      const target = prev.currentAffairs.find((a) => a.id === id);
      if (!target) return prev;
      const nowRead = !target.isRead;
      return {
        ...prev,
        currentAffairs: prev.currentAffairs.map((a) =>
          a.id === id ? { ...a, isRead: nowRead } : a
        ),
        activityLogs: bumpTodayActivity(prev.activityLogs, {
          briefsRead: nowRead ? 1 : -1,
          studyMinutes: nowRead ? target.readMinutes : 0,
        }),
      };
    });
  };

  const handleToggleArticleBookmark = (id: string) => {
    updateSnapshot((prev) => ({
      ...prev,
      currentAffairs: prev.currentAffairs.map((a) =>
        a.id === id ? { ...a, isBookmarked: !a.isBookmarked } : a
      ),
    }));
  };

  const handleSaveAttempt = (attempt: QuizAttempt) => {
    const solvedCount = attempt.correctCount + attempt.incorrectCount;
    const mins = Math.max(5, Math.round(attempt.durationUsedSec / 60));
    const syncedAttempt: QuizAttempt = {
      ...attempt,
      syncStatus: isOnline ? 'synced' : 'pending',
    };
    updateSnapshot((prev) => ({
      ...prev,
      quizAttempts: [syncedAttempt, ...prev.quizAttempts],
      activityLogs: bumpTodayActivity(prev.activityLogs, {
        mcqsSolved: solvedCount,
        studyMinutes: mins,
      }),
      syncOutbox: [
        ...prev.syncOutbox,
        makeOutboxItem('quiz_attempt', 'SUBMIT_TEST', syncedAttempt),
      ],
    }));
  };

  const handleToggleQuizOffline = (quizId: string) => {
    updateSnapshot((prev) => ({
      ...prev,
      quizBanks: prev.quizBanks.map((q) =>
        q.id === quizId ? { ...q, isDownloaded: !q.isDownloaded } : q
      ),
    }));
  };

  const handleSolvePyq = (pyqId: string) => {
    updateSnapshot((prev) => {
      const target = prev.pyqPapers.find((p) => p.id === pyqId);
      const alreadySolved = target?.isSolved;
      return {
        ...prev,
        pyqPapers: prev.pyqPapers.map((p) =>
          p.id === pyqId ? { ...p, isSolved: true } : p
        ),
        activityLogs: alreadySolved
          ? prev.activityLogs
          : bumpTodayActivity(prev.activityLogs, { mcqsSolved: 1, studyMinutes: 3 }),
      };
    });
  };

  const handleTogglePyqBookmark = (pyqId: string) => {
    updateSnapshot((prev) => ({
      ...prev,
      pyqPapers: prev.pyqPapers.map((p) =>
        p.id === pyqId ? { ...p, isBookmarked: !p.isBookmarked } : p
      ),
    }));
  };

  const handleToggleChapterComplete = (bookId: string, chapterId: string) => {
    updateSnapshot((prev) => {
      const book = prev.studyModules.find((m) => m.id === bookId);
      const chapter = book?.chapters.find((c) => c.id === chapterId);
      if (!chapter) return prev;
      const completing = !chapter.completed;

      return {
        ...prev,
        studyModules: prev.studyModules.map((m) =>
          m.id !== bookId
            ? m
            : {
                ...m,
                chapters: m.chapters.map((c) =>
                  c.id === chapterId ? { ...c, completed: completing } : c
                ),
              }
        ),
        activityLogs: bumpTodayActivity(prev.activityLogs, {
          chaptersCompleted: completing ? 1 : -1,
          studyMinutes: completing ? chapter.estimatedMinutes : 0,
        }),
      };
    });
  };

  const handleTogglePackOffline = (bookId: string) => {
    updateSnapshot((prev) => ({
      ...prev,
      studyModules: prev.studyModules.map((m) =>
        m.id === bookId ? { ...m, isDownloaded: !m.isDownloaded } : m
      ),
    }));
  };

  const handleDownloadAllPacks = () => {
    updateSnapshot((prev) => ({
      ...prev,
      studyModules: prev.studyModules.map((m) => ({ ...m, isDownloaded: true })),
      quizBanks: prev.quizBanks.map((q) => ({ ...q, isDownloaded: true })),
    }));
    showToast('All textbook modules and quiz packs cached offline in IndexedDB.');
  };

  const handleCreateThread = (input: {
    title: string;
    body: string;
    subject: SubjectId;
    gsPaper: GSPaper;
  }) => {
    const newThread: ForumThread = {
      id: `thread-${Date.now()}`,
      title: input.title,
      body: input.body,
      subject: input.subject,
      gsPaper: input.gsPaper,
      author: 'Vikramaditya R.',
      createdAt: todayKey,
      upvotes: 1,
      upvotedByMe: true,
      solved: false,
      syncStatus: isOnline ? 'synced' : 'pending',
      replies: [],
    };
    updateSnapshot((prev) => ({
      ...prev,
      forumThreads: [newThread, ...prev.forumThreads],
      syncOutbox: [
        ...prev.syncOutbox,
        makeOutboxItem('forum_thread', 'CREATE', newThread),
      ],
    }));
    showToast(
      isOnline
        ? 'Question published to the peer forum.'
        : 'Question saved locally and queued for sync.'
    );
  };

  const handleAddReply = (threadId: string, body: string) => {
    const reply = {
      id: `rep-${Date.now()}`,
      author: 'Vikramaditya R.',
      role: 'You',
      body,
      createdAt: todayKey,
      upvotes: 1,
      upvotedByMe: true,
      syncStatus: (isOnline ? 'synced' : 'pending') as 'synced' | 'pending',
    };
    updateSnapshot((prev) => ({
      ...prev,
      forumThreads: prev.forumThreads.map((t) =>
        t.id === threadId ? { ...t, replies: [...t.replies, reply] } : t
      ),
      syncOutbox: [
        ...prev.syncOutbox,
        makeOutboxItem('forum_reply', 'CREATE', { threadId, reply }),
      ],
    }));
  };

  const handleUpvoteThread = (threadId: string) => {
    updateSnapshot((prev) => ({
      ...prev,
      forumThreads: prev.forumThreads.map((t) => {
        if (t.id !== threadId) return t;
        const nextUpvoted = !t.upvotedByMe;
        return {
          ...t,
          upvotedByMe: nextUpvoted,
          upvotes: t.upvotes + (nextUpvoted ? 1 : -1),
        };
      }),
    }));
  };

  const handleUpvoteReply = (threadId: string, replyId: string) => {
    updateSnapshot((prev) => ({
      ...prev,
      forumThreads: prev.forumThreads.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          replies: t.replies.map((r) => {
            if (r.id !== replyId) return r;
            const nextUpvoted = !r.upvotedByMe;
            return {
              ...r,
              upvotedByMe: nextUpvoted,
              upvotes: r.upvotes + (nextUpvoted ? 1 : -1),
            };
          }),
        };
      }),
    }));
  };

  const handleUpdateGoalConfig = (nextGoal: StudyGoalConfig) => {
    updateSnapshot((prev) => ({
      ...prev,
      goalConfig: nextGoal,
    }));
  };

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'affairs', label: 'Affairs', icon: Newspaper },
    { id: 'practice', label: 'Practice', icon: ClipboardCheck },
    { id: 'library', label: 'Library', icon: BookOpen },
    { id: 'forum', label: 'Forum', icon: MessageSquare },
  ];

  if (!snapshot) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 text-sm">
        Loading local study workspace...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100 pb-20 md:pb-12 transition-colors">
      {/* Three-Zone Top Bar Contract (<= 48px mobile, 64px desktop) */}
      <header className="sticky top-0 z-30 h-12 md:h-16 border-b border-slate-200 dark:border-slate-800 bg-[#FAF9F6]/90 dark:bg-[#0B1120]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Sankalp IAS
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 h-full"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`h-full inline-flex items-center text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 px-1 ${
                    active
                      ? 'border-indigo-800 dark:border-indigo-400 text-slate-900 dark:text-slate-100'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (Dark/Light Mode Toggle) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-800" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            todayKey={todayKey}
            goalConfig={snapshot.goalConfig}
            todayEntry={todayEntry}
            streakStats={streakStats}
            heatmapGrid={heatmapGrid}
            badges={badges}
            readiness={readiness}
            attempts={snapshot.quizAttempts}
            revisionTasks={snapshot.revisionTasks}
            onLogStudySession={handleLogStudySession}
            onAddRevisionTask={handleAddRevisionTask}
            onToggleRevisionTask={handleToggleRevisionTask}
            onDeleteRevisionTask={handleDeleteRevisionTask}
            onNavigate={(view) => {
              if (view === 'library') {
                setFocusedLibrarySubject(readiness.nextBestAction.subject);
              }
              setActiveTab(view);
            }}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeTab === 'affairs' && (
          <CurrentAffairsView
            articles={snapshot.currentAffairs}
            onToggleRead={handleToggleArticleRead}
            onToggleBookmark={handleToggleArticleBookmark}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            quizBanks={snapshot.quizBanks}
            attempts={snapshot.quizAttempts}
            pyqs={snapshot.pyqPapers}
            onSaveAttempt={handleSaveAttempt}
            onToggleQuizOffline={handleToggleQuizOffline}
            onSolvePyq={handleSolvePyq}
            onTogglePyqBookmark={handleTogglePyqBookmark}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            modules={snapshot.studyModules}
            storageSummary={storageSummary}
            focusedSubject={focusedLibrarySubject}
            onToggleChapterComplete={handleToggleChapterComplete}
            onTogglePackOffline={handleTogglePackOffline}
            onDownloadAllPacks={handleDownloadAllPacks}
          />
        )}

        {activeTab === 'forum' && (
          <ForumView
            threads={snapshot.forumThreads}
            onCreateThread={handleCreateThread}
            onAddReply={handleAddReply}
            onUpvoteThread={handleUpvoteThread}
            onUpvoteReply={handleUpvoteReply}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (h-14 = 56px; total sticky mobile = 48+56 = 104px = 12.3% <= 15%) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active
                  ? 'text-indigo-800 dark:text-indigo-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Study Goals, Push Alerts & Offline Sync Modal */}
      <StudySettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        goalConfig={snapshot.goalConfig}
        onUpdateGoalConfig={handleUpdateGoalConfig}
        storageSummary={storageSummary}
        onDownloadAllOffline={handleDownloadAllPacks}
        onSyncOutbox={() => {
          flushOutbox();
          showToast('Pending offline changes synchronized.');
        }}
        onInAppToast={showToast}
        streakDays={streakStats.currentStreak}
      />

      {/* Offline Connectivity Banner */}
      <OfflineIndicator />

      {/* Subtle Action Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-5 right-4 z-50 max-w-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-3 text-xs font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
