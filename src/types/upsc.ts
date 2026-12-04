export type SubjectId =
  | 'Polity'
  | 'History'
  | 'Art & Culture'
  | 'Governance'
  | 'Economy'
  | 'Geography'
  | 'Environment'
  | 'Science & Tech'
  | 'Ethics'
  | 'CSAT'
  | 'Essay'
  | 'Optional';

export type GSPaper =
  | 'Prelims'
  | 'GS-I'
  | 'GS-II'
  | 'GS-III'
  | 'GS-IV'
  | 'CSAT'
  | 'Essay'
  | 'Optional';

export type CurrentAffairsCategory =
  | 'National Affairs'
  | 'International Relations'
  | 'Indian Polity'
  | 'Economy'
  | 'Government Schemes'
  | 'Environment'
  | 'Science & Technology'
  | 'Reports & Indices'
  | 'Social Issues'
  | 'Important Judgments';

export type CSATSection =
  | 'reading_comprehension'
  | 'logical_reasoning'
  | 'analytical_ability'
  | 'decision_making'
  | 'basic_numeracy'
  | 'data_interpretation';

export interface CurrentAffairArticle {
  id: string;
  date: string;
  title: string;
  category?: CurrentAffairsCategory;
  gsPaper: GSPaper;
  subject: SubjectId;
  syllabusMapping?: string;
  source: string;
  sourceUrl?: string;
  readMinutes: number;
  summary: string;
  background?: string;
  significance?: string;
  challenges?: string;
  governmentMeasures?: string;
  wayForward?: string;
  prelimsPointers: string[];
  mainsPerspective: string;
  mainsQuestions?: string[];
  isRead: boolean;
  isBookmarked: boolean;
  cachedAt: string;
}

export interface Question {
  id: string;
  subject: SubjectId;
  topic?: string;
  csatSection?: CSATSection;
  difficulty?: 'easy' | 'medium' | 'hard';
  contentOrigin?: 'original_practice' | 'sample_seed';
  passageText?: string;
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
  mode: 'subject' | 'mock' | 'csat' | 'daily_ca' | 'custom';
  subject: SubjectId | 'All GS';
  durationMinutes: number;
  totalMarks: number;
  positiveMark: number;
  negativeMark: number;
  version: number;
  isDownloaded: boolean;
  sizeKb: number;
  isOfficialFormat?: boolean;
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
  mode: 'subject' | 'mock' | 'csat' | 'daily_ca' | 'custom';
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
  paperCategory?:
    | 'Prelims GS I'
    | 'Prelims CSAT II'
    | 'Mains Essay'
    | 'Mains GS I'
    | 'Mains GS II'
    | 'Mains GS III'
    | 'Mains GS IV'
    | 'Mains Optional';
  subject: SubjectId;
  topic?: string;
  examStage: 'Prelims' | 'Mains';
  questionText: string;
  statements?: string[];
  options?: string[];
  correctIndex?: number;
  officialKeyStatus?: 'official_verified' | 'subjective_mains' | 'pending_verification';
  sourceCitation?: string;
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

export interface IncorrectNoteItem {
  id: string;
  questionId: string;
  subject: SubjectId;
  prompt: string;
  correctAnswerText: string;
  selectedAnswerText: string;
  explanation: string;
  textbookRef: string;
  wrongCount: number;
  userNote: string;
  resolved: boolean;
  lastMissedAt: string;
}

export interface MainsRubricCriterion {
  id: string;
  name: string;
  description: string;
  maxScore: number;
}

export interface MainsQuestionItem {
  id: string;
  paper: 'Essay' | 'GS-I' | 'GS-II' | 'GS-III' | 'GS-IV' | 'Optional';
  optionalSubject?: string;
  subject: SubjectId;
  topic: string;
  questionText: string;
  wordLimit: number;
  maxMarks: number;
  suggestedMinutes: number;
  isDailyPractice: boolean;
  contentOrigin: 'original_practice' | 'sample_seed';
  modelGuidance: {
    introduction: string;
    keyDimensions: string[];
    conclusion: string;
    keywords: string[];
  };
  rubric: MainsRubricCriterion[];
}

export interface MainsFeedback {
  overallImpression: string;
  strengths: string[];
  gapsToAddress: string[];
  structureScoreOutOf10: number;
  contentScoreOutOf10: number;
  suggestions: string[];
  limitationsNote: string;
  modelUsed: string;
}

export interface MainsSubmission {
  clientSubmissionId: string;
  questionId: string;
  paper: 'Essay' | 'GS-I' | 'GS-II' | 'GS-III' | 'GS-IV' | 'Optional';
  questionText: string;
  answerText: string;
  wordCount: number;
  timeSpentSec: number;
  status: 'draft' | 'submitted' | 'evaluated';
  selfScores?: Record<string, number>;
  aiFeedback?: MainsFeedback;
  updatedAt: string;
  submittedAt?: string;
  syncStatus: 'synced' | 'pending';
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
  entityType:
    | 'quiz_attempt'
    | 'revision_task'
    | 'forum_thread'
    | 'forum_reply'
    | 'progress'
    | 'mains_submission'
    | 'bookmark';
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
