import type {
  DailyActivityEntry,
  MilestoneBadge,
  PYQItem,
  QuizAttempt,
  StudyGoalConfig,
  SubjectId,
  TextbookModule,
} from '../types/upsc';
import { addDaysToDateKey } from './examEngine';

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  freezeShieldsEarned: number;
  freezeShieldsRemaining: number;
  todayActive: boolean;
  streakAtRisk: boolean;
}

export interface HeatmapCell {
  dateKey: string;
  label: string;
  studyMinutes: number;
  mcqsSolved: number;
  briefsRead: number;
  chaptersCompleted: number;
  intensity: 0 | 1 | 2 | 3;
  isToday: boolean;
}

export interface SubjectReadiness {
  subject: SubjectId;
  chaptersCompleted: number;
  totalChapters: number;
  quizAccuracyPct: number;
  readinessPct: number;
}

export interface SyllabusReadinessSummary {
  overallReadinessPct: number;
  daysUntilExam: number;
  subjects: SubjectReadiness[];
  nextBestAction: {
    title: string;
    reason: string;
    targetView: 'library' | 'practice' | 'affairs';
    subject: SubjectId;
  };
}

export function isActivityDayQualified(entry: DailyActivityEntry | undefined): boolean {
  if (!entry) return false;
  return (
    entry.studyMinutes >= 15 ||
    entry.mcqsSolved >= 3 ||
    entry.briefsRead >= 1 ||
    entry.chaptersCompleted >= 1 ||
    entry.revisionsCleared >= 1
  );
}

export function computeActivityIntensity(
  entry: DailyActivityEntry | undefined,
  goal: Pick<StudyGoalConfig, 'dailyMinutesTarget' | 'dailyMcqsTarget' | 'dailyBriefsTarget'>
): 0 | 1 | 2 | 3 {
  if (!entry || !isActivityDayQualified(entry)) return 0;

  const minRatio = entry.studyMinutes / Math.max(1, goal.dailyMinutesTarget);
  const mcqRatio = entry.mcqsSolved / Math.max(1, goal.dailyMcqsTarget);
  const briefRatio = entry.briefsRead / Math.max(1, goal.dailyBriefsTarget);
  const composite = (minRatio + mcqRatio + briefRatio) / 3;

  if (composite >= 1.15 || entry.studyMinutes >= goal.dailyMinutesTarget * 1.25) return 3;
  if (composite >= 0.7 || entry.studyMinutes >= goal.dailyMinutesTarget * 0.75) return 2;
  return 1;
}

/**
 * Calculates current streak, longest streak, and 7-day Streak Freeze Shields.
 * A freeze shield (earned per 7 consecutive study days) absorbs up to 1 missed day without breaking a streak.
 */
export function calculateStreakStats(
  logs: DailyActivityEntry[],
  todayKey: string
): StreakStats {
  const logMap = new Map<string, DailyActivityEntry>();
  for (const entry of logs) {
    logMap.set(entry.dateKey, entry);
  }

  const qualifiedDates = Array.from(logMap.values())
    .filter((e) => isActivityDayQualified(e) && e.dateKey <= todayKey)
    .map((e) => e.dateKey)
    .sort();

  const totalActiveDays = qualifiedDates.length;
  const todayActive = isActivityDayQualified(logMap.get(todayKey));

  if (qualifiedDates.length === 0) {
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

  let run = 0;
  let longestStreak = 0;
  let freezeShieldsEarned = 0;
  let freezesUsed = 0;
  let prevDate: string | null = null;

  for (const d of qualifiedDates) {
    if (!prevDate) {
      run = 1;
    } else if (addDaysToDateKey(prevDate, 1) === d) {
      run += 1;
    } else if (
      addDaysToDateKey(prevDate, 2) === d &&
      freezeShieldsEarned > freezesUsed
    ) {
      freezesUsed += 1;
      run += 1;
    } else {
      run = 1;
    }

    if (run % 7 === 0) {
      freezeShieldsEarned += 1;
    }
    if (run > longestStreak) {
      longestStreak = run;
    }
    prevDate = d;
  }

  const lastDate = qualifiedDates[qualifiedDates.length - 1];
  const yesterdayKey = addDaysToDateKey(todayKey, -1);
  const twoDaysAgoKey = addDaysToDateKey(todayKey, -2);

  let currentStreak = 0;
  if (lastDate === todayKey || lastDate === yesterdayKey) {
    currentStreak = run;
  } else if (lastDate === twoDaysAgoKey && freezeShieldsEarned > freezesUsed) {
    currentStreak = run;
  }

  const freezeShieldsRemaining = Math.max(0, freezeShieldsEarned - freezesUsed);

  return {
    currentStreak,
    longestStreak,
    totalActiveDays,
    freezeShieldsEarned,
    freezeShieldsRemaining,
    todayActive,
    streakAtRisk: !todayActive && currentStreak > 0,
  };
}

export function buildHeatmapGrid(
  logs: DailyActivityEntry[],
  todayKey: string,
  goal: Pick<StudyGoalConfig, 'dailyMinutesTarget' | 'dailyMcqsTarget' | 'dailyBriefsTarget'>,
  weeks = 12
): HeatmapCell[][] {
  const logMap = new Map<string, DailyActivityEntry>();
  for (const entry of logs) {
    logMap.set(entry.dateKey, entry);
  }

  const totalDays = weeks * 7;
  const startKey = addDaysToDateKey(todayKey, -(totalDays - 1));
  const grid: HeatmapCell[][] = [];

  for (let w = 0; w < weeks; w++) {
    const column: HeatmapCell[] = [];
    for (let d = 0; d < 7; d++) {
      const offset = w * 7 + d;
      const dateKey = addDaysToDateKey(startKey, offset);
      const entry = logMap.get(dateKey);
      const intensity = computeActivityIntensity(entry, goal);
      const [yy, mm, dd] = dateKey.split('-').map(Number);
      const dt = new Date(Date.UTC(yy, mm - 1, dd));
      const label = dt.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
      column.push({
        dateKey,
        label,
        studyMinutes: entry?.studyMinutes ?? 0,
        mcqsSolved: entry?.mcqsSolved ?? 0,
        briefsRead: entry?.briefsRead ?? 0,
        chaptersCompleted: entry?.chaptersCompleted ?? 0,
        intensity,
        isToday: dateKey === todayKey,
      });
    }
    grid.push(column);
  }

  return grid;
}

export interface MilestoneEvaluationInput {
  modules: TextbookModule[];
  attempts: QuizAttempt[];
  pyqs: PYQItem[];
  streak: StreakStats;
  forumRepliesByMe: number;
  todayKey: string;
  previousBadges?: MilestoneBadge[];
}

export function evaluateMilestoneBadges(input: MilestoneEvaluationInput): MilestoneBadge[] {
  const prevMap = new Map<string, MilestoneBadge>();
  for (const b of input.previousBadges ?? []) {
    prevMap.set(b.id, b);
  }

  const getModuleProgress = (subject: SubjectId) => {
    const matching = input.modules.filter((m) => m.subject === subject);
    const total = matching.reduce((acc, m) => acc + m.chapters.length, 0);
    const done = matching.reduce(
      (acc, m) => acc + m.chapters.filter((c) => c.completed).length,
      0
    );
    return { done, total: Math.max(1, total) };
  };

  const polity = getModuleProgress('Polity');
  const history = getModuleProgress('History');
  const economy = getModuleProgress('Economy');
  const geoEnv = (() => {
    const g = getModuleProgress('Geography');
    const e = getModuleProgress('Environment');
    return { done: g.done + e.done, total: Math.max(1, g.total + e.total) };
  })();

  const totalMcqsSolved =
    input.attempts.reduce((acc, a) => acc + a.correctCount + a.incorrectCount, 0) +
    input.pyqs.filter((p) => p.isSolved).length;

  const fullMocksCompleted = input.attempts.filter((a) => a.mode === 'mock').length;

  const specs: Array<Omit<MilestoneBadge, 'progressPct' | 'unlocked' | 'unlockedAt'>> = [
    {
      id: 'badge-polity-scholar',
      title: 'Constitutional Scholar',
      subtitle: 'Complete all Indian Polity curriculum chapters',
      category: 'module',
      criteriaLabel: `${polity.done}/${polity.total} Polity modules`,
      currentCount: polity.done,
      targetCount: polity.total,
    },
    {
      id: 'badge-history-chronicler',
      title: 'Modern Chronicler',
      subtitle: 'Complete Modern Indian History textbook modules',
      category: 'module',
      criteriaLabel: `${history.done}/${history.total} History modules`,
      currentCount: history.done,
      targetCount: history.total,
    },
    {
      id: 'badge-economy-strategist',
      title: 'Fiscal Strategist',
      subtitle: 'Complete Indian Economy & Budget modules',
      category: 'module',
      criteriaLabel: `${economy.done}/${economy.total} Economy modules`,
      currentCount: economy.done,
      targetCount: economy.total,
    },
    {
      id: 'badge-geo-steward',
      title: 'Atlas & Ecology Steward',
      subtitle: 'Master Geography & Environment curriculum modules',
      category: 'module',
      criteriaLabel: `${geoEnv.done}/${geoEnv.total} Geo & Env modules`,
      currentCount: geoEnv.done,
      targetCount: geoEnv.total,
    },
    {
      id: 'badge-seven-day-resolve',
      title: 'Seven-Day Resolve',
      subtitle: 'Maintain an unbroken 7-day study streak',
      category: 'consistency',
      criteriaLabel: `${Math.min(input.streak.longestStreak, 7)}/7 consecutive days`,
      currentCount: Math.min(input.streak.longestStreak, 7),
      targetCount: 7,
    },
    {
      id: 'badge-prelims-centurion',
      title: 'Prelims Centurion',
      subtitle: 'Solve 50+ UPSC MCQs & Previous Year Questions',
      category: 'practice',
      criteriaLabel: `${Math.min(totalMcqsSolved, 50)}/50 questions solved`,
      currentCount: Math.min(totalMcqsSolved, 50),
      targetCount: 50,
    },
    {
      id: 'badge-mock-veteran',
      title: 'Mock Test Veteran',
      subtitle: 'Complete 2 full timed Prelims Mock Tests',
      category: 'practice',
      criteriaLabel: `${Math.min(fullMocksCompleted, 2)}/2 timed mocks`,
      currentCount: Math.min(fullMocksCompleted, 2),
      targetCount: 2,
    },
    {
      id: 'badge-peer-mentor',
      title: 'Peer Mentor',
      subtitle: 'Contribute 3 peer explanations in the Community Forum',
      category: 'consistency',
      criteriaLabel: `${Math.min(input.forumRepliesByMe, 3)}/3 peer replies`,
      currentCount: Math.min(input.forumRepliesByMe, 3),
      targetCount: 3,
    },
  ];

  return specs.map((spec) => {
    const unlocked = spec.currentCount >= spec.targetCount;
    const prev = prevMap.get(spec.id);
    const unlockedAt = unlocked ? prev?.unlockedAt ?? input.todayKey : null;
    const progressPct = Math.min(
      100,
      Math.round((spec.currentCount / Math.max(1, spec.targetCount)) * 100)
    );
    return {
      ...spec,
      progressPct,
      unlocked,
      unlockedAt,
    };
  });
}

export function computeSyllabusReadiness(
  modules: TextbookModule[],
  attempts: QuizAttempt[],
  todayKey: string,
  targetExamDate: string
): SyllabusReadinessSummary {
  const subjectsList: SubjectId[] = [
    'Polity',
    'History',
    'Economy',
    'Geography',
    'Environment',
    'Ethics',
  ];

  const subjects: SubjectReadiness[] = subjectsList.map((subject) => {
    const mods = modules.filter((m) => m.subject === subject);
    const totalChapters = mods.reduce((acc, m) => acc + m.chapters.length, 0);
    const chaptersCompleted = mods.reduce(
      (acc, m) => acc + m.chapters.filter((c) => c.completed).length,
      0
    );

    const subStats = attempts.flatMap((a) =>
      a.subjectBreakdown.filter((s) => s.subject === subject)
    );
    const attemptedTotal = subStats.reduce((acc, s) => acc + s.correct + s.incorrect, 0);
    const correctTotal = subStats.reduce((acc, s) => acc + s.correct, 0);
    const quizAccuracyPct =
      attemptedTotal === 0 ? 0 : Math.round((correctTotal / attemptedTotal) * 100);

    const modulePct = totalChapters === 0 ? 0 : (chaptersCompleted / totalChapters) * 100;
    const readinessPct = Math.round(
      attemptedTotal > 0 ? modulePct * 0.65 + quizAccuracyPct * 0.35 : modulePct
    );

    return {
      subject,
      chaptersCompleted,
      totalChapters,
      quizAccuracyPct,
      readinessPct,
    };
  });

  const overallReadinessPct = Math.round(
    subjects.reduce((acc, s) => acc + s.readinessPct, 0) / Math.max(1, subjects.length)
  );

  const [ty, tm, td] = todayKey.split('-').map(Number);
  const [ey, em, ed] = targetExamDate.split('-').map(Number);
  const diffMs = Date.UTC(ey, em - 1, ed) - Date.UTC(ty, tm - 1, td);
  const daysUntilExam = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  const lowest = [...subjects].sort((a, b) => a.readinessPct - b.readinessPct)[0];
  const nextBestAction = {
    title: `Advance ${lowest.subject} Modules`,
    reason: `${lowest.chaptersCompleted} of ${lowest.totalChapters} chapters completed (${lowest.readinessPct}% readiness)`,
    targetView: 'library' as const,
    subject: lowest.subject,
  };

  return {
    overallReadinessPct,
    daysUntilExam,
    subjects,
    nextBestAction,
  };
}
