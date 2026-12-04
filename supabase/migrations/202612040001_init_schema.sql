-- ============================================================================
-- Sankalp IAS — Phase 2 Migration 0001: Core Relational Schema, Constraints & Indexes
-- Target: PostgreSQL 15+ (Supabase)
-- Notes:
--   - Credentials are NEVER stored in public tables; Supabase auth.users handles auth.
--   - Official PYQs are stored separately from original/sample practice questions.
--   - Client sync IDs (client_*_id) support idempotent offline-to-cloud sync.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 1. USERS, PROFILES, ROLES & PERMISSIONS (RBAC)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  target_exam_year INTEGER CHECK (target_exam_year BETWEEN 2025 AND 2035),
  optional_subject TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'hi')),
  daily_minutes_target INTEGER NOT NULL DEFAULT 120 CHECK (daily_minutes_target BETWEEN 15 AND 720),
  daily_mcqs_target INTEGER NOT NULL DEFAULT 25 CHECK (daily_mcqs_target BETWEEN 1 AND 300),
  daily_briefs_target INTEGER NOT NULL DEFAULT 3 CHECK (daily_briefs_target BETWEEN 1 AND 50),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended')),
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.roles (
  id SMALLSERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE CHECK (name IN ('student', 'editor', 'admin')),
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.permissions (
  id SMALLSERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  role_id SMALLINT NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id SMALLINT NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_id SMALLINT NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON public.user_roles(role_id);

-- ============================================================================
-- 2. CURRICULUM TAXONOMY, CONTENT SOURCES & PUBLICATION HISTORY
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  exam_stage TEXT NOT NULL CHECK (exam_stage IN ('prelims', 'csat', 'mains', 'optional', 'all')),
  gs_paper TEXT NOT NULL CHECK (gs_paper IN ('Prelims', 'CSAT', 'Essay', 'GS-I', 'GS-II', 'GS-III', 'GS-IV', 'Optional', 'General')),
  is_optional BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  parent_topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  syllabus_code TEXT,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (subject_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_topics_subject_id ON public.topics(subject_id);

CREATE TABLE IF NOT EXISTS public.content_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  source_type TEXT NOT NULL CHECK (source_type IN ('official_upsc', 'pib', 'government_report', 'standard_textbook', 'newspaper', 'court_judgment', 'editorial')),
  base_url TEXT,
  reliability_notes TEXT,
  is_authoritative BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.content_publication_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('study_module', 'question', 'official_pyq', 'mock_examination', 'current_affair', 'daily_quiz', 'mains_question')),
  entity_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('created', 'updated', 'scheduled', 'published', 'unpublished', 'archived')),
  previous_status TEXT,
  new_status TEXT NOT NULL,
  notes TEXT,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pub_history_entity ON public.content_publication_history(entity_type, entity_id, created_at DESC);

-- ============================================================================
-- 3. STUDY MODULES & CHAPTERS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.study_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  book_title TEXT NOT NULL,
  author TEXT NOT NULL,
  edition TEXT NOT NULL DEFAULT '1st Edition',
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE RESTRICT,
  accent_hex TEXT NOT NULL DEFAULT '#1E3A8A',
  storage_path TEXT,
  estimated_size_kb INTEGER NOT NULL DEFAULT 250 CHECK (estimated_size_kb >= 0),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_modules_subject_status ON public.study_modules(subject_id, status);

CREATE TABLE IF NOT EXISTS public.study_chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES public.study_modules(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
  chapter_number TEXT NOT NULL,
  title TEXT NOT NULL,
  estimated_minutes INTEGER NOT NULL DEFAULT 30 CHECK (estimated_minutes BETWEEN 1 AND 600),
  summary TEXT NOT NULL,
  high_yield_facts JSONB NOT NULL DEFAULT '[]'::jsonb,
  key_references JSONB NOT NULL DEFAULT '[]'::jsonb,
  storage_path TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (module_id, chapter_number)
);

CREATE INDEX IF NOT EXISTS idx_study_chapters_module_id ON public.study_chapters(module_id, sort_order);

-- ============================================================================
-- 4. PRELIMS & CSAT QUESTION BANK (ORIGINAL / PRACTICE QUESTIONS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE RESTRICT,
  topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
  exam_track TEXT NOT NULL CHECK (exam_track IN ('prelims_gs', 'csat', 'daily_ca')),
  csat_section TEXT CHECK (csat_section IN ('reading_comprehension', 'logical_reasoning', 'analytical_ability', 'decision_making', 'basic_numeracy', 'data_interpretation')),
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  content_origin TEXT NOT NULL DEFAULT 'original_practice' CHECK (content_origin IN ('original_practice', 'sample_seed')),
  passage_text TEXT,
  prompt TEXT NOT NULL,
  statements JSONB NOT NULL DEFAULT '[]'::jsonb,
  positive_marks NUMERIC(5,2) NOT NULL DEFAULT 2.00 CHECK (positive_marks > 0),
  negative_marks NUMERIC(5,2) NOT NULL DEFAULT 0.66 CHECK (negative_marks >= 0),
  textbook_ref TEXT,
  source_id UUID REFERENCES public.content_sources(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT csat_section_required_for_csat CHECK (
    (exam_track = 'csat' AND csat_section IS NOT NULL) OR exam_track <> 'csat'
  )
);

CREATE INDEX IF NOT EXISTS idx_questions_track_subject_status ON public.questions(exam_track, subject_id, status);
CREATE INDEX IF NOT EXISTS idx_questions_topic_id ON public.questions(topic_id);

CREATE TABLE IF NOT EXISTS public.question_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  option_index SMALLINT NOT NULL CHECK (option_index BETWEEN 0 AND 4),
  option_label TEXT NOT NULL CHECK (option_label IN ('A', 'B', 'C', 'D', 'E')),
  option_text TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (question_id, option_index),
  UNIQUE (question_id, option_label)
);

-- Enforce at most one correct option per objective question
CREATE UNIQUE INDEX IF NOT EXISTS idx_question_single_correct_option
  ON public.question_options(question_id)
  WHERE is_correct = TRUE;

CREATE TABLE IF NOT EXISTS public.question_explanations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL UNIQUE REFERENCES public.questions(id) ON DELETE CASCADE,
  explanation_text TEXT NOT NULL,
  elimination_tip TEXT,
  reference_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 5. OFFICIAL UPSC PYQ DATABASE (2011–2025, VERIFIED & SEPARATED)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.official_pyqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_year INTEGER NOT NULL CHECK (exam_year BETWEEN 2011 AND 2025),
  exam_stage TEXT NOT NULL CHECK (exam_stage IN ('prelims_gs', 'prelims_csat', 'mains_essay', 'mains_gs1', 'mains_gs2', 'mains_gs3', 'mains_gs4', 'mains_optional')),
  paper_code TEXT NOT NULL,
  question_number INTEGER CHECK (question_number > 0),
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE RESTRICT,
  topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
  passage_text TEXT,
  question_text TEXT NOT NULL,
  statements JSONB NOT NULL DEFAULT '[]'::jsonb,
  options JSONB, -- Nullable for Mains; array of {label, text} for Prelims/CSAT
  official_answer_key TEXT CHECK (official_answer_key IN ('A', 'B', 'C', 'D', 'DROPPED') OR official_answer_key IS NULL),
  answer_key_status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (answer_key_status IN ('official_verified', 'dropped_by_upsc', 'subjective_mains', 'pending_verification')),
  marks NUMERIC(5,2) NOT NULL CHECK (marks > 0),
  explanation TEXT,
  model_answer_guidance JSONB,
  textbook_ref TEXT,
  source_id UUID REFERENCES public.content_sources(id) ON DELETE SET NULL,
  source_citation TEXT NOT NULL,
  is_verified_official BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pyqs_year_stage_subject ON public.official_pyqs(exam_year DESC, exam_stage, subject_id, status);
CREATE INDEX IF NOT EXISTS idx_pyqs_search_fts ON public.official_pyqs USING GIN (to_tsvector('english', coalesce(question_text, '') || ' ' || coalesce(paper_code, '')));

-- ============================================================================
-- 6. MOCK EXAMINATIONS, ATTEMPTS & SUBMITTED ANSWERS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.mock_examinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  exam_type TEXT NOT NULL CHECK (exam_type IN ('prelims_gs1', 'csat_paper2', 'subject_test', 'custom_test', 'mains_essay', 'mains_gs1', 'mains_gs2', 'mains_gs3', 'mains_gs4', 'mains_optional')),
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  total_questions INTEGER NOT NULL CHECK (total_questions BETWEEN 1 AND 200),
  total_marks NUMERIC(6,2) NOT NULL CHECK (total_marks > 0),
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes BETWEEN 5 AND 240),
  positive_mark NUMERIC(5,2) NOT NULL DEFAULT 2.00 CHECK (positive_mark >= 0),
  negative_mark NUMERIC(5,2) NOT NULL DEFAULT 0.66 CHECK (negative_mark >= 0),
  instructions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_official_format BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  scheduled_for TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mock_exams_type_status ON public.mock_examinations(exam_type, status);

CREATE TABLE IF NOT EXISTS public.mock_test_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mock_exam_id UUID NOT NULL REFERENCES public.mock_examinations(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  pyq_id UUID REFERENCES public.official_pyqs(id) ON DELETE CASCADE,
  question_order INTEGER NOT NULL CHECK (question_order >= 1),
  section_label TEXT,
  UNIQUE (mock_exam_id, question_order),
  CONSTRAINT mock_question_exactly_one_source CHECK (
    ((question_id IS NOT NULL)::int + (pyq_id IS NOT NULL)::int) = 1
  )
);

CREATE INDEX IF NOT EXISTS idx_mock_test_questions_exam ON public.mock_test_questions(mock_exam_id, question_order);

CREATE TABLE IF NOT EXISTS public.test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_attempt_id TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mock_exam_id UUID REFERENCES public.mock_examinations(id) ON DELETE SET NULL,
  test_title TEXT NOT NULL,
  attempt_mode TEXT NOT NULL CHECK (attempt_mode IN ('subject', 'topic', 'random', 'custom', 'mock_gs1', 'mock_csat', 'daily_quiz')),
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'abandoned')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  duration_used_sec INTEGER NOT NULL DEFAULT 0 CHECK (duration_used_sec >= 0),
  score NUMERIC(7,2) NOT NULL DEFAULT 0,
  max_marks NUMERIC(7,2) NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  incorrect_count INTEGER NOT NULL DEFAULT 0,
  unattempted_count INTEGER NOT NULL DEFAULT 0,
  accuracy_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
  subject_breakdown JSONB NOT NULL DEFAULT '[]'::jsonb,
  marked_for_review JSONB NOT NULL DEFAULT '[]'::jsonb,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, client_attempt_id)
);

CREATE INDEX IF NOT EXISTS idx_test_attempts_user_completed ON public.test_attempts(user_id, completed_at DESC);

CREATE TABLE IF NOT EXISTS public.submitted_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.test_attempts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE SET NULL,
  pyq_id UUID REFERENCES public.official_pyqs(id) ON DELETE SET NULL,
  selected_option_index SMALLINT CHECK (selected_option_index BETWEEN 0 AND 4),
  is_correct BOOLEAN,
  is_marked_for_review BOOLEAN NOT NULL DEFAULT FALSE,
  time_spent_sec INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_sec >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submitted_answers_attempt_id ON public.submitted_answers(attempt_id);
CREATE INDEX IF NOT EXISTS idx_submitted_answers_user_id ON public.submitted_answers(user_id);

-- ============================================================================
-- 7. MAINS CENTRE: QUESTIONS, RUBRICS & ANSWER SUBMISSIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.mains_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paper TEXT NOT NULL CHECK (paper IN ('Essay', 'GS-I', 'GS-II', 'GS-III', 'GS-IV', 'Optional')),
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE RESTRICT,
  topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
  question_text TEXT NOT NULL,
  word_limit INTEGER NOT NULL DEFAULT 250 CHECK (word_limit IN (150, 200, 250, 1000, 1200)),
  max_marks NUMERIC(5,2) NOT NULL DEFAULT 15.00 CHECK (max_marks > 0),
  suggested_minutes INTEGER NOT NULL DEFAULT 11 CHECK (suggested_minutes BETWEEN 3 AND 180),
  is_daily_practice BOOLEAN NOT NULL DEFAULT FALSE,
  practice_date DATE,
  model_answer_guidance JSONB NOT NULL DEFAULT '{}'::jsonb,
  content_origin TEXT NOT NULL DEFAULT 'original_practice' CHECK (content_origin IN ('original_practice', 'sample_seed')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mains_questions_paper_status ON public.mains_questions(paper, status, practice_date DESC);

CREATE TABLE IF NOT EXISTS public.mains_rubrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mains_question_id UUID NOT NULL REFERENCES public.mains_questions(id) ON DELETE CASCADE,
  criterion_name TEXT NOT NULL,
  criterion_description TEXT NOT NULL,
  max_score NUMERIC(4,2) NOT NULL CHECK (max_score > 0),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.mains_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_submission_id TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mains_question_id UUID REFERENCES public.mains_questions(id) ON DELETE SET NULL,
  pyq_id UUID REFERENCES public.official_pyqs(id) ON DELETE SET NULL,
  paper TEXT NOT NULL CHECK (paper IN ('Essay', 'GS-I', 'GS-II', 'GS-III', 'GS-IV', 'Optional')),
  answer_text TEXT NOT NULL DEFAULT '',
  word_count INTEGER NOT NULL DEFAULT 0 CHECK (word_count >= 0),
  time_spent_sec INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_sec >= 0),
  submission_status TEXT NOT NULL DEFAULT 'draft' CHECK (submission_status IN ('draft', 'submitted', 'evaluated')),
  self_evaluation_scores JSONB,
  ai_feedback JSONB, -- Optional AI-assisted feedback with explicit limitations metadata
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, client_submission_id),
  CONSTRAINT mains_submission_target_check CHECK (
    ((mains_question_id IS NOT NULL)::int + (pyq_id IS NOT NULL)::int) >= 1
  )
);

CREATE INDEX IF NOT EXISTS idx_mains_submissions_user_updated ON public.mains_submissions(user_id, updated_at DESC);

-- ============================================================================
-- 8. DAILY CURRENT AFFAIRS & DAILY QUIZZES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.current_affairs_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  publication_date DATE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'National Affairs',
    'International Relations',
    'Indian Polity',
    'Economy',
    'Government Schemes',
    'Environment',
    'Science & Technology',
    'Reports & Indices',
    'Social Issues',
    'Important Judgments'
  )),
  gs_paper TEXT NOT NULL CHECK (gs_paper IN ('Prelims', 'GS-I', 'GS-II', 'GS-III', 'GS-IV')),
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE RESTRICT,
  topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
  source_id UUID REFERENCES public.content_sources(id) ON DELETE SET NULL,
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  syllabus_mapping TEXT NOT NULL,
  read_minutes INTEGER NOT NULL DEFAULT 5 CHECK (read_minutes BETWEEN 1 AND 60),
  simple_explanation TEXT NOT NULL,
  background TEXT NOT NULL,
  significance TEXT NOT NULL,
  challenges TEXT NOT NULL,
  government_measures TEXT NOT NULL,
  way_forward TEXT NOT NULL,
  prelims_facts JSONB NOT NULL DEFAULT '[]'::jsonb,
  mains_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published', 'unpublished', 'archived')),
  scheduled_for TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ca_pub_date_status ON public.current_affairs_articles(publication_date DESC, status);
CREATE INDEX IF NOT EXISTS idx_ca_category_paper ON public.current_affairs_articles(category, gs_paper);

CREATE TABLE IF NOT EXISTS public.daily_quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_date DATE NOT NULL,
  title TEXT NOT NULL,
  cadence TEXT NOT NULL DEFAULT 'daily' CHECK (cadence IN ('daily', 'weekly_revision', 'monthly_revision')),
  duration_minutes INTEGER NOT NULL DEFAULT 20 CHECK (duration_minutes BETWEEN 5 AND 120),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published', 'archived')),
  scheduled_for TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (quiz_date, cadence)
);

CREATE TABLE IF NOT EXISTS public.daily_quiz_questions (
  daily_quiz_id UUID NOT NULL REFERENCES public.daily_quizzes(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  question_order INTEGER NOT NULL CHECK (question_order >= 1),
  PRIMARY KEY (daily_quiz_id, question_id),
  UNIQUE (daily_quiz_id, question_order)
);

-- ============================================================================
-- 9. PRIVATE STUDENT DATA: BOOKMARKS, INCORRECT NOTEBOOK, PLANNER, PROGRESS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('question', 'official_pyq', 'current_affair', 'study_chapter', 'mains_question')),
  entity_id UUID NOT NULL,
  personal_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, entity_type, entity_id)
);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user_type ON public.bookmarks(user_id, entity_type, created_at DESC);

CREATE TABLE IF NOT EXISTS public.incorrect_answer_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  pyq_id UUID REFERENCES public.official_pyqs(id) ON DELETE CASCADE,
  wrong_count INTEGER NOT NULL DEFAULT 1 CHECK (wrong_count >= 1),
  user_mistake_note TEXT,
  resolved BOOLEAN NOT NULL DEFAULT FALSE,
  last_missed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT incorrect_note_target_check CHECK (
    ((question_id IS NOT NULL)::int + (pyq_id IS NOT NULL)::int) = 1
  )
);

CREATE INDEX IF NOT EXISTS idx_incorrect_notes_user ON public.incorrect_answer_notes(user_id, resolved, last_missed_at DESC);

CREATE TABLE IF NOT EXISTS public.study_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  target_exam_name TEXT NOT NULL DEFAULT 'UPSC CSE Prelims + Mains',
  target_exam_date DATE NOT NULL,
  weekly_hours_target INTEGER NOT NULL DEFAULT 35 CHECK (weekly_hours_target BETWEEN 1 AND 120),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_plans_user ON public.study_plans(user_id, is_active);

CREATE TABLE IF NOT EXISTS public.revision_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_task_id TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  study_plan_id UUID REFERENCES public.study_plans(id) ON DELETE SET NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 3),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  due_date DATE NOT NULL,
  interval_day INTEGER NOT NULL DEFAULT 1 CHECK (interval_day IN (1, 3, 7, 21)),
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, client_task_id)
);

CREATE INDEX IF NOT EXISTS idx_revision_schedules_user_due ON public.revision_schedules(user_id, completed, due_date);

CREATE TABLE IF NOT EXISTS public.progress_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date_key DATE NOT NULL,
  study_minutes INTEGER NOT NULL DEFAULT 0 CHECK (study_minutes >= 0),
  mcqs_solved INTEGER NOT NULL DEFAULT 0 CHECK (mcqs_solved >= 0),
  briefs_read INTEGER NOT NULL DEFAULT 0 CHECK (briefs_read >= 0),
  chapters_completed INTEGER NOT NULL DEFAULT 0 CHECK (chapters_completed >= 0),
  revisions_cleared INTEGER NOT NULL DEFAULT 0 CHECK (revisions_cleared >= 0),
  completed_chapter_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, date_key)
);

CREATE INDEX IF NOT EXISTS idx_progress_records_user_date ON public.progress_records(user_id, date_key DESC);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  notification_type TEXT NOT NULL DEFAULT 'system' CHECK (notification_type IN ('system', 'streak', 'revision', 'current_affairs', 'mock_exam')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  action_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id, is_read, created_at DESC);

-- ============================================================================
-- 10. SECURITY AUDIT LOGS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  ip_address INET,
  user_agent TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_created ON public.audit_logs(actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON public.audit_logs(resource_type, resource_id);

-- ============================================================================
-- UPDATED_AT TRIGGERS
-- ============================================================================

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles',
    'subjects',
    'topics',
    'study_modules',
    'study_chapters',
    'questions',
    'official_pyqs',
    'mock_examinations',
    'submitted_answers',
    'mains_questions',
    'mains_submissions',
    'current_affairs_articles',
    'daily_quizzes',
    'incorrect_answer_notes',
    'study_plans',
    'revision_schedules',
    'progress_records'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;
