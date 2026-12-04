import type {
  PYQItem,
  Question,
  RevisionTask,
  SubjectId,
  SubjectScoreBreakdown,
} from '../types/upsc';

export interface ScoreResult {
  score: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracyPct: number;
  subjectBreakdown: SubjectScoreBreakdown[];
}

export function roundToTwo(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Evaluates a UPSC quiz or Prelims mock test with official negative marking (+2 / -0.66 default).
 */
export function scoreUpscAttempt(
  questions: Question[],
  answers: Record<string, number>,
  positiveMark = 2,
  negativeMark = 0.66
): ScoreResult {
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  let score = 0;

  const bySubject = new Map<
    SubjectId,
    { correct: number; incorrect: number; unattempted: number; marks: number; maxMarks: number }
  >();

  for (const q of questions) {
    const bucket = bySubject.get(q.subject) ?? {
      correct: 0,
      incorrect: 0,
      unattempted: 0,
      marks: 0,
      maxMarks: 0,
    };
    bucket.maxMarks += positiveMark;

    const selected = answers[q.id];
    if (selected === undefined || selected === null) {
      unattemptedCount += 1;
      bucket.unattempted += 1;
    } else if (selected === q.correctIndex) {
      correctCount += 1;
      score += positiveMark;
      bucket.correct += 1;
      bucket.marks += positiveMark;
    } else {
      incorrectCount += 1;
      score -= negativeMark;
      bucket.incorrect += 1;
      bucket.marks -= negativeMark;
    }
    bySubject.set(q.subject, bucket);
  }

  const maxMarks = roundToTwo(questions.length * positiveMark);
  const attempted = correctCount + incorrectCount;
  const accuracyPct = attempted === 0 ? 0 : Math.round((correctCount / attempted) * 100);

  const subjectBreakdown: SubjectScoreBreakdown[] = Array.from(bySubject.entries()).map(
    ([subject, stats]) => {
      const subAttempted = stats.correct + stats.incorrect;
      return {
        subject,
        correct: stats.correct,
        incorrect: stats.incorrect,
        unattempted: stats.unattempted,
        marks: roundToTwo(stats.marks),
        maxMarks: roundToTwo(stats.maxMarks),
        accuracyPct: subAttempted === 0 ? 0 : Math.round((stats.correct / subAttempted) * 100),
      };
    }
  );

  return {
    score: roundToTwo(score),
    maxMarks,
    correctCount,
    incorrectCount,
    unattemptedCount,
    accuracyPct,
    subjectBreakdown,
  };
}

const SPACED_INTERVALS: Array<1 | 3 | 7 | 21> = [1, 3, 7, 21];

export function getNextSpacedInterval(current: 1 | 3 | 7 | 21): 1 | 3 | 7 | 21 {
  const idx = SPACED_INTERVALS.indexOf(current);
  if (idx === -1 || idx === SPACED_INTERVALS.length - 1) return 21;
  return SPACED_INTERVALS[idx + 1];
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function advanceRevisionTask(task: RevisionTask, todayKey: string): RevisionTask {
  const nextInterval = getNextSpacedInterval(task.intervalDay);
  return {
    ...task,
    completed: true,
    intervalDay: nextInterval,
    dueDate: addDaysToDateKey(todayKey, nextInterval),
    updatedAt: new Date().toISOString(),
  };
}

export function validateRevisionTaskInput(input: {
  title: string;
  subject: string;
  dueDate: string;
}): string | null {
  if (!input.title || input.title.trim().length < 3) {
    return 'Please enter a revision topic title (at least 3 characters).';
  }
  if (!input.subject || input.subject.trim().length === 0) {
    return 'Please select a UPSC subject.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) {
    return 'Please pick a valid target revision date.';
  }
  return null;
}

export function validateForumPostInput(input: {
  title: string;
  body: string;
  subject: string;
}): string | null {
  if (!input.title || input.title.trim().length < 6) {
    return 'Question title must be at least 6 characters.';
  }
  if (!input.body || input.body.trim().length < 12) {
    return 'Please describe your doubt in at least 12 characters so peers can help.';
  }
  if (!input.subject) {
    return 'Please select the relevant subject.';
  }
  return null;
}

export function filterPyqs(
  items: PYQItem[],
  filters: {
    year?: number | 'all';
    stage?: 'all' | 'Prelims' | 'Mains';
    subject?: SubjectId | 'all';
    search?: string;
  }
): PYQItem[] {
  const query = (filters.search ?? '').trim().toLowerCase();
  return items.filter((item) => {
    if (filters.year && filters.year !== 'all' && item.year !== filters.year) {
      return false;
    }
    if (filters.stage && filters.stage !== 'all' && item.examStage !== filters.stage) {
      return false;
    }
    if (filters.subject && filters.subject !== 'all' && item.subject !== filters.subject) {
      return false;
    }
    if (query.length > 0) {
      const haystack = `${item.questionText} ${item.subject} ${item.paper} ${item.textbookRef}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function buildCustomPracticeQuestions(
  pool: Question[],
  options: {
    subject: SubjectId | 'All GS';
    count: 10 | 25 | 50 | 100;
    shuffle?: boolean;
  }
): Question[] {
  const filtered =
    options.subject === 'All GS'
      ? pool.filter((q) => q.subject !== 'CSAT')
      : pool.filter((q) => q.subject === options.subject);

  const list = [...filtered];
  if (options.shuffle) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
  }
  return list.slice(0, Math.min(options.count, list.length));
}

