import { z } from 'zod';

const safeHttpUrlSchema = z
  .string()
  .trim()
  .url()
  .refine((val) => {
    try {
      const u = new URL(val);
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
      const host = u.hostname.toLowerCase();
      if (
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '0.0.0.0' ||
        host === '169.254.169.254' ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
      ) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }, 'URL must be a public http/https URL');

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2).max(120).optional(),
  target_exam_year: z.number().int().min(2025).max(2035).nullable().optional(),
  optional_subject: z.string().trim().max(120).nullable().optional(),
  daily_minutes_target: z.number().int().min(15).max(720).optional(),
  daily_mcqs_target: z.number().int().min(1).max(300).optional(),
  daily_briefs_target: z.number().int().min(1).max(50).optional(),
});

export const submitAttemptSchema = z.object({
  client_attempt_id: z.string().trim().min(3).max(120),
  mock_exam_id: z.string().uuid().nullable().optional(),
  test_title: z.string().trim().min(2).max(200),
  attempt_mode: z.enum([
    'subject',
    'topic',
    'random',
    'custom',
    'mock_gs1',
    'mock_csat',
    'daily_quiz',
  ]),
  started_at: z.string().datetime(),
  completed_at: z.string().datetime(),
  duration_used_sec: z.number().int().min(0).max(86400),
  answers: z.record(z.string(), z.number().int().min(0).max(4)),
  marked_for_review: z.array(z.string()).default([]),
  positive_mark: z.number().min(0).max(10).default(2),
  negative_mark: z.number().min(0).max(5).default(0.66),
  questions: z
    .array(
      z.object({
        id: z.string().min(1),
        subject: z.string().min(1),
        correctIndex: z.number().int().min(0).max(4),
      })
    )
    .min(1)
    .max(200),
});

export const mainsSubmissionSchema = z.object({
  mains_question_id: z.string().uuid().nullable().optional(),
  pyq_id: z.string().uuid().nullable().optional(),
  paper: z.enum(['Essay', 'GS-I', 'GS-II', 'GS-III', 'GS-IV', 'Optional']),
  answer_text: z.string().max(30000),
  time_spent_sec: z.number().int().min(0).max(18000),
  submission_status: z.enum(['draft', 'submitted', 'evaluated']).default('draft'),
  self_evaluation_scores: z.record(z.string(), z.number().min(0).max(10)).optional(),
});

export const mainsFeedbackRequestSchema = z.object({
  paper: z.enum(['Essay', 'GS-I', 'GS-II', 'GS-III', 'GS-IV', 'Optional']),
  questionText: z.string().trim().min(10).max(2000),
  wordLimit: z.number().int().min(100).max(1500),
  answerText: z.string().trim().min(20).max(25000),
});

export const adminCreateQuestionSchema = z.object({
  subject_id: z.string().uuid(),
  topic_id: z.string().uuid().nullable().optional(),
  exam_track: z.enum(['prelims_gs', 'csat', 'daily_ca']),
  csat_section: z
    .enum([
      'reading_comprehension',
      'logical_reasoning',
      'analytical_ability',
      'decision_making',
      'basic_numeracy',
      'data_interpretation',
    ])
    .nullable()
    .optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  content_origin: z.enum(['original_practice', 'sample_seed']).default('original_practice'),
  passage_text: z.string().max(8000).nullable().optional(),
  prompt: z.string().trim().min(8).max(4000),
  statements: z.array(z.string().trim().min(1)).max(8).default([]),
  options: z.array(z.string().trim().min(1)).min(4).max(5),
  correct_index: z.number().int().min(0).max(4),
  explanation_text: z.string().trim().min(5).max(5000),
  elimination_tip: z.string().max(1500).optional(),
  textbook_ref: z.string().max(300).optional(),
  status: z.enum(['draft', 'published']).default('draft'),
});

export const adminBulkImportQuestionsSchema = z.object({
  questions: z.array(adminCreateQuestionSchema).min(1).max(200),
});

export const adminCreatePyqSchema = z.object({
  exam_year: z.number().int().min(2011).max(2025),
  exam_stage: z.enum([
    'prelims_gs',
    'prelims_csat',
    'mains_essay',
    'mains_gs1',
    'mains_gs2',
    'mains_gs3',
    'mains_gs4',
    'mains_optional',
  ]),
  paper_code: z.string().trim().min(2).max(80),
  question_number: z.number().int().positive().nullable().optional(),
  subject_id: z.string().uuid(),
  topic_id: z.string().uuid().nullable().optional(),
  passage_text: z.string().max(8000).nullable().optional(),
  question_text: z.string().trim().min(10).max(5000),
  statements: z.array(z.string()).default([]),
  options: z
    .array(
      z.object({
        label: z.enum(['A', 'B', 'C', 'D']),
        text: z.string().trim().min(1),
      })
    )
    .length(4)
    .nullable()
    .optional(),
  official_answer_key: z.enum(['A', 'B', 'C', 'D', 'DROPPED']).nullable().optional(),
  answer_key_status: z
    .enum(['official_verified', 'dropped_by_upsc', 'subjective_mains', 'pending_verification'])
    .default('pending_verification'),
  marks: z.number().positive().max(250),
  explanation: z.string().max(5000).optional(),
  textbook_ref: z.string().max(300).optional(),
  source_citation: z.string().trim().min(4).max(300),
  is_verified_official: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('draft'),
});

export const adminCreateCurrentAffairSchema = z.object({
  slug: z.string().trim().min(3).max(160),
  publication_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string().trim().min(5).max(300),
  category: z.enum([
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
  ]),
  gs_paper: z.enum(['Prelims', 'GS-I', 'GS-II', 'GS-III', 'GS-IV']),
  subject_id: z.string().uuid(),
  source_name: z.string().trim().min(2).max(160),
  source_url: safeHttpUrlSchema,
  syllabus_mapping: z.string().trim().min(3).max(300),
  read_minutes: z.number().int().min(1).max(60).default(5),
  simple_explanation: z.string().trim().min(20).max(6000),
  background: z.string().trim().min(10).max(6000),
  significance: z.string().trim().min(10).max(6000),
  challenges: z.string().trim().min(10).max(6000),
  government_measures: z.string().trim().min(10).max(6000),
  way_forward: z.string().trim().min(10).max(6000),
  prelims_facts: z.array(z.string().trim().min(3)).min(1).max(15),
  mains_questions: z.array(z.string().trim().min(5)).max(5).default([]),
  status: z.enum(['draft', 'scheduled', 'published']).default('draft'),
  scheduled_for: z.string().datetime().nullable().optional(),
});

export const adminRoleUpdateSchema = z.object({
  roles: z.array(z.enum(['student', 'editor', 'admin'])).min(1),
});

export const syncPushSchema = z.object({
  attempts: z
    .array(
      z.object({
        client_attempt_id: z.string().min(3),
        test_title: z.string().min(1),
        attempt_mode: z.enum([
          'subject',
          'topic',
          'random',
          'custom',
          'mock_gs1',
          'mock_csat',
          'daily_quiz',
        ]),
        started_at: z.string(),
        completed_at: z.string(),
        duration_used_sec: z.number().int().min(0),
        score: z.number(),
        max_marks: z.number(),
        correct_count: z.number().int().min(0),
        incorrect_count: z.number().int().min(0),
        unattempted_count: z.number().int().min(0),
        accuracy_pct: z.number().min(0).max(100),
        subject_breakdown: z.array(z.unknown()).default([]),
        marked_for_review: z.array(z.string()).default([]),
      })
    )
    .max(100)
    .default([]),
  revisionTasks: z
    .array(
      z.object({
        client_task_id: z.string().min(2),
        title: z.string().min(3),
        priority: z.enum(['high', 'medium', 'low']),
        due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        interval_day: z.union([z.literal(1), z.literal(3), z.literal(7), z.literal(21)]),
        completed: z.boolean(),
      })
    )
    .max(200)
    .default([]),
  progressLogs: z
    .array(
      z.object({
        date_key: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        study_minutes: z.number().int().min(0),
        mcqs_solved: z.number().int().min(0),
        briefs_read: z.number().int().min(0),
        chapters_completed: z.number().int().min(0),
        revisions_cleared: z.number().int().min(0),
      })
    )
    .max(120)
    .default([]),
});
