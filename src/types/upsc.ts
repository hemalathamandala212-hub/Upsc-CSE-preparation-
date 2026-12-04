export type SubjectId =
  | 'Polity'
  | 'History'
  | 'Economy'
  | 'Geography'
  | 'Environment'
  | 'Science & Tech'
  | 'Ethics'
  | 'CSAT';

export type GSPaper = 'Prelims' | 'GS-I' | 'GS-II' | 'GS-III' | 'GS-IV' | 'CSAT';

export interface CurrentAffairArticle {
  id: string;
  date: string;
  title: string;
  gsPaper: GSPaper;
  subject: SubjectId;
  source: string;
  readMinutes: number;
  summary: string;
  prelimsPointers: string[];
  mainsPerspective: string;
  isRead: boolean;
  isBookmarked: boolean;
  cachedAt: string;
}

export interface Question {
  id: string;
  subject: SubjectId;
  prompt: string;
  statements?: string[];
  options: string[];
  correctIndex: number;
  explanation: string;
  textbookRef: string;
}

export interface QuizBank {
  id: string;
  title: string;
  mode: 'subject' | 'mock';
  subject: SubjectId | 'All GS';
  durationMinutes: number;
  totalMarks: number;
  positiveMark: number;
  negativeMark: number;
  version: number;
  isDownloaded: boolean;
  sizeKb: number;
  questions: Question[];
}

export interface SubjectScoreBreakdown {
  subject: SubjectId;
  correct: number;
  incorrect: number;
  unattempted: number;
  marks: number;
  maxMarks: number;
  accuracyPct: number;
}

export interface QuizAttempt {
  attemptId: string;
  testId: string;
  testTitle: string;
  mode: 'subject' | 'mock';
  startedAt: string;
  completedAt: string;
  durationUsedSec: number;
  answers: Record<string, number>;
  markedForReview: string[];
  score: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracyPct: number;
  subjectBreakdown: SubjectScoreBreakdown[];
  syncStatus: 'synced' | 'pending';
}

export interface PYQItem {
  id: string;
  year: number;
  paper: GSPaper;
  subject: SubjectId;
  examStage: 'Prelims' | 'Mains';
  questionText: string;
  statements?: string[];
  options?: string[];
  correctIndex?: number;
  marks: number;
  eliminationStrategy?: string;
  modelAnswer?: {
    introduction: string;
    bodyPoints: string[];
    conclusion: string;
    keywords: string[];
  };
  textbookRef: string;
  isSolved: boolean;
  isBookmarked: boolean;
}

export interface TextbookChapter {
  id: string;
  moduleNumber: string;
  title: string;
  estimatedMinutes: number;
  summary: string;
  highYieldFacts: string[];
  keyReferences: string[];
  completed: boolean;
}

export interface TextbookModule {
  id: string;
  bookTitle: string;
  author: string;
  edition: string;
  subject: SubjectId;
  gsPaper: GSPaper;
  coverImage?: string;
  accentHex: string;
  version: number;
  isDownloaded: boolean;
  sizeKb: number;
  chapters: TextbookChapter[];
}

export interface RevisionTask {
  id: string;
  title: string;
  subject: SubjectId;
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  intervalDay: 1 | 3 | 7 | 21;
  completed: boolean;
  updatedAt: string;
}

export interface ForumReply {
  id: string;
  author: string;
  role: string;
  body: string;
  createdAt: string;
  upvotes: number;
  upvotedByMe?: boolean;
  isAccepted?: boolean;
  syncStatus: 'synced' | 'pending';
}

export interface ForumThread {
  id: string;
  title: string;
  body: string;
  subject: SubjectId;
  gsPaper: GSPaper;
  author: string;
  createdAt: string;
  upvotes: number;
  upvotedByMe?: boolean;
  solved: boolean;
  syncStatus: 'synced' | 'pending';
  replies: ForumReply[];
}

export interface DailyActivityEntry {
  dateKey: string; // YYYY-MM-DD
  studyMinutes: number;
  mcqsSolved: number;
  briefsRead: number;
  chaptersCompleted: number;
  revisionsCleared: number;
}

export interface StudyGoalConfig {
  dailyMinutesTarget: number;
  dailyMcqsTarget: number;
  dailyBriefsTarget: number;
  targetExamName: string;
  targetExamDate: string; // YYYY-MM-DD
  reminderEnabled: boolean;
  reminderTime: string; // HH:MM
}

export interface MilestoneBadge {
  id: string;
  title: string;
  subtitle: string;
  category: 'module' | 'practice' | 'consistency';
  criteriaLabel: string;
  currentCount: number;
  targetCount: number;
  progressPct: number;
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface SyncOutboxItem {
  id: string;
  entityType: 'quiz_attempt' | 'revision_task' | 'forum_thread' | 'forum_reply' | 'progress';
  action: string;
  payload: unknown;
  createdAt: string;
  retryCount: number;
  status: 'queued' | 'synced' | 'failed';
}

export interface StorageSummary {
  usedKb: number;
  quotaMb: number;
  percentUsed: number;
  downloadedPacksCount: number;
  totalPacksCount: number;
  pendingOutboxCount: number;
}
