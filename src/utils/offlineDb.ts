import type {
  CurrentAffairArticle,
  DailyActivityEntry,
  ForumThread,
  IncorrectNoteItem,
  MainsSubmission,
  PYQItem,
  QuizAttempt,
  QuizBank,
  RevisionTask,
  StorageSummary,
  StudyGoalConfig,
  SyncOutboxItem,
  TextbookModule,
} from '../types/upsc';
import {
  createInitialGoalConfig,
  createSeedActivityLogs,
  createSeedAttempts,
  createSeedCurrentAffairs,
  createSeedForumThreads,
  createSeedPyqs,
  createSeedQuizzes,
  createSeedRevisionTasks,
  createSeedTextbooks,
  getTodayKey,
} from '../data/upscSeedData';
import {
  createExtendedPyqs,
  createExtendedQuizBanks,
  enrichSeedCurrentAffair,
} from '../data/upscExtendedSeedData';

const DB_NAME = 'sankalp_upsc_db';
const DB_VERSION = 2;
const FALLBACK_STORAGE_KEY = 'sankalp_upsc_fallback_state_v2';

const STORES = [
  'study_modules',
  'current_affairs',
  'quiz_banks',
  'quiz_attempts',
  'pyq_papers',
  'daily_activity_log',
  'revision_tasks',
  'forum_threads',
  'sync_outbox',
  'app_settings',
  'incorrect_notes',
  'mains_submissions',
] as const;

type StoreName = (typeof STORES)[number];

export interface AppDatabaseSnapshot {
  studyModules: TextbookModule[];
  currentAffairs: CurrentAffairArticle[];
  quizBanks: QuizBank[];
  quizAttempts: QuizAttempt[];
  pyqPapers: PYQItem[];
  activityLogs: DailyActivityEntry[];
  revisionTasks: RevisionTask[];
  forumThreads: ForumThread[];
  syncOutbox: SyncOutboxItem[];
  goalConfig: StudyGoalConfig;
  incorrectNotes: IncorrectNoteItem[];
  mainsSubmissions: MainsSubmission[];
  bookmarkedQuestionIds: string[];
  lastSyncedAt: string | null;
}

function mergeById<T extends { id: string }>(existing: T[], additions: T[]): T[] {
  const seen = new Set(existing.map((i) => i.id));
  const merged = [...existing];
  for (const item of additions) {
    if (!seen.has(item.id)) {
      merged.push(item);
      seen.add(item.id);
    }
  }
  return merged;
}

export function buildSeedSnapshot(): AppDatabaseSnapshot {
  const todayKey = getTodayKey();
  return {
    studyModules: createSeedTextbooks(),
    currentAffairs: createSeedCurrentAffairs(todayKey).map(enrichSeedCurrentAffair),
    quizBanks: [...createSeedQuizzes(), ...createExtendedQuizBanks()],
    quizAttempts: createSeedAttempts(todayKey),
    pyqPapers: [...createSeedPyqs(), ...createExtendedPyqs()],
    activityLogs: createSeedActivityLogs(todayKey),
    revisionTasks: createSeedRevisionTasks(todayKey),
    forumThreads: createSeedForumThreads(todayKey),
    syncOutbox: [],
    goalConfig: createInitialGoalConfig(todayKey),
    incorrectNotes: [],
    mainsSubmissions: [],
    bookmarkedQuestionIds: [],
    lastSyncedAt: null,
  };
}

function openIndexedDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    let settled = false;
    const finishReject = (err: Error) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      reject(err);
    };
    const timer = window.setTimeout(() => {
      finishReject(new Error('IndexedDB open timed out'));
    }, 1200);

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      const keyPaths: Record<StoreName, string> = {
        study_modules: 'id',
        current_affairs: 'id',
        quiz_banks: 'id',
        quiz_attempts: 'attemptId',
        pyq_papers: 'id',
        daily_activity_log: 'dateKey',
        revision_tasks: 'id',
        forum_threads: 'id',
        sync_outbox: 'id',
        app_settings: 'key',
        incorrect_notes: 'id',
        mains_submissions: 'clientSubmissionId',
      };
      for (const storeName of STORES) {
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, { keyPath: keyPaths[storeName] });
        }
      }
    };
    request.onblocked = () => {
      finishReject(new Error('IndexedDB upgrade blocked by open connection'));
    };
    request.onsuccess = () => {
      if (settled) {
        request.result.close();
        return;
      }
      settled = true;
      window.clearTimeout(timer);
      const db = request.result;
      db.onversionchange = () => {
        db.close();
      };
      resolve(db);
    };
    request.onerror = () => {
      finishReject(request.error ?? new Error('Failed to open IndexedDB'));
    };
  });
}

async function readAllFromStore<T>(db: IDBDatabase, storeName: StoreName): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

async function writeAllToStore<T>(
  db: IDBDatabase,
  storeName: StoreName,
  items: T[]
): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.clear();
    for (const item of items) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function saveFallback(snapshot: AppDatabaseSnapshot): void {
  try {
    localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors in restricted mode
  }
}

function loadFallback(): AppDatabaseSnapshot | null {
  try {
    const raw =
      localStorage.getItem(FALLBACK_STORAGE_KEY) ||
      localStorage.getItem('sankalp_upsc_fallback_state_v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppDatabaseSnapshot>;
    const seed = buildSeedSnapshot();
    return {
      ...seed,
      ...parsed,
      incorrectNotes: parsed.incorrectNotes ?? [],
      mainsSubmissions: parsed.mainsSubmissions ?? [],
      bookmarkedQuestionIds: parsed.bookmarkedQuestionIds ?? [],
      lastSyncedAt: parsed.lastSyncedAt ?? null,
    };
  } catch {
    return null;
  }
}

export async function loadDatabaseSnapshot(): Promise<AppDatabaseSnapshot> {
  try {
    const db = await openIndexedDb();
    const existingModules = await readAllFromStore<TextbookModule>(db, 'study_modules');
    if (existingModules.length === 0) {
      db.close();
      const seed = buildSeedSnapshot();
      await persistDatabaseSnapshot(seed);
      return seed;
    }

    const [
      studyModules,
      currentAffairsRaw,
      quizBanks,
      quizAttempts,
      pyqPapersRaw,
      activityLogs,
      revisionTasks,
      forumThreads,
      syncOutbox,
      settingsRows,
      incorrectNotes,
      mainsSubmissions,
    ] = await Promise.all([
      readAllFromStore<TextbookModule>(db, 'study_modules'),
      readAllFromStore<CurrentAffairArticle>(db, 'current_affairs'),
      readAllFromStore<QuizBank>(db, 'quiz_banks'),
      readAllFromStore<QuizAttempt>(db, 'quiz_attempts'),
      readAllFromStore<PYQItem>(db, 'pyq_papers'),
      readAllFromStore<DailyActivityEntry>(db, 'daily_activity_log'),
      readAllFromStore<RevisionTask>(db, 'revision_tasks'),
      readAllFromStore<ForumThread>(db, 'forum_threads'),
      readAllFromStore<SyncOutboxItem>(db, 'sync_outbox'),
      readAllFromStore<{ key: string; value: unknown }>(db, 'app_settings'),
      readAllFromStore<IncorrectNoteItem>(db, 'incorrect_notes'),
      readAllFromStore<MainsSubmission>(db, 'mains_submissions'),
    ]);

    db.close();

    const goalRow = settingsRows.find((r) => r.key === 'goalConfig');
    const bookmarksRow = settingsRows.find((r) => r.key === 'bookmarkedQuestionIds');
    const syncRow = settingsRows.find((r) => r.key === 'lastSyncedAt');
    const todayKey = getTodayKey();
    const bookOrder = [
      'book-polity',
      'book-history',
      'book-economy',
      'book-geography',
      'book-environment',
      'book-ethics',
    ];
    studyModules.sort((a, b) => {
      const ia = bookOrder.indexOf(a.id);
      const ib = bookOrder.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    const allSeedQuizzes = [...createSeedQuizzes(), ...createExtendedQuizBanks()];
    const downloadedQuizIds = new Set(
      quizBanks.filter((q) => q.isDownloaded).map((q) => q.id)
    );
    const mergedQuizzes = allSeedQuizzes.map((sq) => ({
      ...sq,
      isDownloaded: downloadedQuizIds.size > 0 ? downloadedQuizIds.has(sq.id) : sq.isDownloaded,
    }));

    const currentAffairs = currentAffairsRaw.map(enrichSeedCurrentAffair);
    const pyqPapers = mergeById(pyqPapersRaw, createExtendedPyqs());

    currentAffairs.sort((a, b) => b.date.localeCompare(a.date));
    quizAttempts.sort((a, b) => b.completedAt.localeCompare(a.completedAt));
    pyqPapers.sort((a, b) => b.year - a.year);
    forumThreads.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    mainsSubmissions.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    return {
      studyModules,
      currentAffairs,
      quizBanks: mergedQuizzes,
      quizAttempts,
      pyqPapers,
      activityLogs,
      revisionTasks,
      forumThreads,
      syncOutbox,
      goalConfig: (goalRow?.value as StudyGoalConfig) ?? createInitialGoalConfig(todayKey),
      incorrectNotes,
      mainsSubmissions,
      bookmarkedQuestionIds: (bookmarksRow?.value as string[]) ?? [],
      lastSyncedAt: (syncRow?.value as string | null) ?? null,
    };
  } catch {
    const fallback = loadFallback();
    if (fallback) return fallback;
    const seed = buildSeedSnapshot();
    saveFallback(seed);
    return seed;
  }
}

export async function persistDatabaseSnapshot(snapshot: AppDatabaseSnapshot): Promise<void> {
  saveFallback(snapshot);
  try {
    const db = await openIndexedDb();
    await Promise.all([
      writeAllToStore(db, 'study_modules', snapshot.studyModules),
      writeAllToStore(db, 'current_affairs', snapshot.currentAffairs),
      writeAllToStore(db, 'quiz_banks', snapshot.quizBanks),
      writeAllToStore(db, 'quiz_attempts', snapshot.quizAttempts),
      writeAllToStore(db, 'pyq_papers', snapshot.pyqPapers),
      writeAllToStore(db, 'daily_activity_log', snapshot.activityLogs),
      writeAllToStore(db, 'revision_tasks', snapshot.revisionTasks),
      writeAllToStore(db, 'forum_threads', snapshot.forumThreads),
      writeAllToStore(db, 'sync_outbox', snapshot.syncOutbox),
      writeAllToStore(db, 'incorrect_notes', snapshot.incorrectNotes),
      writeAllToStore(db, 'mains_submissions', snapshot.mainsSubmissions),
      writeAllToStore(db, 'app_settings', [
        { key: 'goalConfig', value: snapshot.goalConfig },
        { key: 'bookmarkedQuestionIds', value: snapshot.bookmarkedQuestionIds },
        { key: 'lastSyncedAt', value: snapshot.lastSyncedAt },
      ]),
    ]);
    db.close();
  } catch {
    // Fallback already written to localStorage
  }
}

export async function estimateOfflineStorage(snapshot: AppDatabaseSnapshot): Promise<StorageSummary> {
  const downloadedModules = snapshot.studyModules.filter((m) => m.isDownloaded);
  const downloadedQuizzes = snapshot.quizBanks.filter((q) => q.isDownloaded);
  const moduleKb = downloadedModules.reduce((acc, m) => acc + m.sizeKb, 0);
  const quizKb = downloadedQuizzes.reduce((acc, q) => acc + q.sizeKb, 0);
  const affairsKb = snapshot.currentAffairs.length * 14;
  const pyqKb = snapshot.pyqPapers.length * 18;
  const logicalKb = moduleKb + quizKb + affairsKb + pyqKb;

  let quotaMb = 250;
  let browserUsedKb = logicalKb;

  try {
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      if (estimate.quota) {
        quotaMb = Math.round(estimate.quota / (1024 * 1024));
      }
      if (estimate.usage) {
        browserUsedKb = Math.max(logicalKb, Math.round(estimate.usage / 1024));
      }
    }
  } catch {
    // Ignore storage estimate restrictions
  }

  return {
    usedKb: browserUsedKb,
    quotaMb,
    percentUsed: Math.min(100, Math.round((browserUsedKb / (quotaMb * 1024)) * 1000) / 10),
    downloadedPacksCount: downloadedModules.length + downloadedQuizzes.length,
    totalPacksCount: snapshot.studyModules.length + snapshot.quizBanks.length,
    pendingOutboxCount: snapshot.syncOutbox.filter((item) => item.status === 'queued').length,
  };
}
