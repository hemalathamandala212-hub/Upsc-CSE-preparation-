-- ============================================================================
-- Sankalp IAS — Phase 2 Migration 0002: Auth Trigger, RBAC Helpers, RLS & Storage
-- Target: PostgreSQL 15+ (Supabase)
-- Security Principles:
--   - Students can ONLY access/modify their own private records.
--   - Role assignment/escalation is strictly restricted to admins.
--   - Draft/scheduled/archived content is hidden from students.
-- ============================================================================

-- ============================================================================
-- 1. SECURITY-DEFINER RBAC HELPERS (NO RLS RECURSION)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_user_has_role(target_role TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = (SELECT auth.uid())
      AND r.name = target_role
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_user_has_role('admin');
$$;

CREATE OR REPLACE FUNCTION public.is_editor_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_user_has_role('admin') OR public.current_user_has_role('editor');
$$;

-- ============================================================================
-- 2. NEW USER SIGNUP TRIGGER (CREATES PROFILE + DEFAULT 'student' ROLE)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  student_role_id SMALLINT;
  safe_name TEXT;
BEGIN
  safe_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    split_part(COALESCE(NEW.email, 'aspirant@sankalpias.local'), '@', 1)
  );
  IF char_length(safe_name) < 2 THEN
    safe_name := 'UPSC Aspirant';
  END IF;

  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, COALESCE(NEW.email, ''), safe_name)
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email;

  SELECT id INTO student_role_id FROM public.roles WHERE name = 'student' LIMIT 1;
  IF student_role_id IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role_id)
    VALUES (NEW.id, student_role_id)
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 3. ENABLE ROW LEVEL SECURITY ON ALL PUBLIC TABLES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_publication_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_explanations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.official_pyqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_examinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_test_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submitted_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mains_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mains_rubrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mains_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.current_affairs_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incorrect_answer_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revision_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 4. POLICIES: PROFILES & RBAC
-- ============================================================================

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  USING (id = (SELECT auth.uid()) OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (id = (SELECT auth.uid()))
  WITH CHECK (
    id = (SELECT auth.uid())
    AND account_status = (SELECT p.account_status FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update"
  ON public.profiles FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "roles_read_authenticated" ON public.roles;
CREATE POLICY "roles_read_authenticated"
  ON public.roles FOR SELECT
  TO authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "permissions_read_authenticated" ON public.permissions;
CREATE POLICY "permissions_read_authenticated"
  ON public.permissions FOR SELECT
  TO authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "role_permissions_read_authenticated" ON public.role_permissions;
CREATE POLICY "role_permissions_read_authenticated"
  ON public.role_permissions FOR SELECT
  TO authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "user_roles_select_own_or_admin" ON public.user_roles;
CREATE POLICY "user_roles_select_own_or_admin"
  ON public.user_roles FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR public.is_admin());

DROP POLICY IF EXISTS "user_roles_admin_manage" ON public.user_roles;
CREATE POLICY "user_roles_admin_manage"
  ON public.user_roles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 5. POLICIES: SUBJECTS, TOPICS & EDITORIAL GOVERNANCE
-- ============================================================================

DROP POLICY IF EXISTS "subjects_read_all" ON public.subjects;
CREATE POLICY "subjects_read_all"
  ON public.subjects FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "subjects_editor_admin_write" ON public.subjects;
CREATE POLICY "subjects_editor_admin_write"
  ON public.subjects FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "topics_read_all" ON public.topics;
CREATE POLICY "topics_read_all"
  ON public.topics FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "topics_editor_admin_write" ON public.topics;
CREATE POLICY "topics_editor_admin_write"
  ON public.topics FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "content_sources_read_all" ON public.content_sources;
CREATE POLICY "content_sources_read_all"
  ON public.content_sources FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "content_sources_editor_admin_write" ON public.content_sources;
CREATE POLICY "content_sources_editor_admin_write"
  ON public.content_sources FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "pub_history_editor_admin_read" ON public.content_publication_history;
CREATE POLICY "pub_history_editor_admin_read"
  ON public.content_publication_history FOR SELECT
  USING (public.is_editor_or_admin());

DROP POLICY IF EXISTS "pub_history_editor_admin_insert" ON public.content_publication_history;
CREATE POLICY "pub_history_editor_admin_insert"
  ON public.content_publication_history FOR INSERT
  WITH CHECK (public.is_editor_or_admin());

-- ============================================================================
-- 6. POLICIES: PUBLISHED EDUCATIONAL CONTENT (READ PUBLISHED; EDITOR/ADMIN WRITE)
-- ============================================================================

DROP POLICY IF EXISTS "study_modules_read" ON public.study_modules;
CREATE POLICY "study_modules_read"
  ON public.study_modules FOR SELECT
  USING (status = 'published' OR public.is_editor_or_admin());

DROP POLICY IF EXISTS "study_modules_write" ON public.study_modules;
CREATE POLICY "study_modules_write"
  ON public.study_modules FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "study_chapters_read" ON public.study_chapters;
CREATE POLICY "study_chapters_read"
  ON public.study_chapters FOR SELECT
  USING (
    public.is_editor_or_admin()
    OR EXISTS (
      SELECT 1 FROM public.study_modules m
      WHERE m.id = study_chapters.module_id AND m.status = 'published'
    )
  );

DROP POLICY IF EXISTS "study_chapters_write" ON public.study_chapters;
CREATE POLICY "study_chapters_write"
  ON public.study_chapters FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "questions_read" ON public.questions;
CREATE POLICY "questions_read"
  ON public.questions FOR SELECT
  USING (status = 'published' OR public.is_editor_or_admin());

DROP POLICY IF EXISTS "questions_write" ON public.questions;
CREATE POLICY "questions_write"
  ON public.questions FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "question_options_read" ON public.question_options;
CREATE POLICY "question_options_read"
  ON public.question_options FOR SELECT
  USING (
    public.is_editor_or_admin()
    OR EXISTS (
      SELECT 1 FROM public.questions q
      WHERE q.id = question_options.question_id AND q.status = 'published'
    )
  );

DROP POLICY IF EXISTS "question_options_write" ON public.question_options;
CREATE POLICY "question_options_write"
  ON public.question_options FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "question_explanations_read" ON public.question_explanations;
CREATE POLICY "question_explanations_read"
  ON public.question_explanations FOR SELECT
  USING (
    public.is_editor_or_admin()
    OR EXISTS (
      SELECT 1 FROM public.questions q
      WHERE q.id = question_explanations.question_id AND q.status = 'published'
    )
  );

DROP POLICY IF EXISTS "question_explanations_write" ON public.question_explanations;
CREATE POLICY "question_explanations_write"
  ON public.question_explanations FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "official_pyqs_read" ON public.official_pyqs;
CREATE POLICY "official_pyqs_read"
  ON public.official_pyqs FOR SELECT
  USING (status = 'published' OR public.is_editor_or_admin());

DROP POLICY IF EXISTS "official_pyqs_write" ON public.official_pyqs;
CREATE POLICY "official_pyqs_write"
  ON public.official_pyqs FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "mock_examinations_read" ON public.mock_examinations;
CREATE POLICY "mock_examinations_read"
  ON public.mock_examinations FOR SELECT
  USING (status = 'published' OR public.is_editor_or_admin());

DROP POLICY IF EXISTS "mock_examinations_write" ON public.mock_examinations;
CREATE POLICY "mock_examinations_write"
  ON public.mock_examinations FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "mock_test_questions_read" ON public.mock_test_questions;
CREATE POLICY "mock_test_questions_read"
  ON public.mock_test_questions FOR SELECT
  USING (
    public.is_editor_or_admin()
    OR EXISTS (
      SELECT 1 FROM public.mock_examinations me
      WHERE me.id = mock_test_questions.mock_exam_id AND me.status = 'published'
    )
  );

DROP POLICY IF EXISTS "mock_test_questions_write" ON public.mock_test_questions;
CREATE POLICY "mock_test_questions_write"
  ON public.mock_test_questions FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "mains_questions_read" ON public.mains_questions;
CREATE POLICY "mains_questions_read"
  ON public.mains_questions FOR SELECT
  USING (status = 'published' OR public.is_editor_or_admin());

DROP POLICY IF EXISTS "mains_questions_write" ON public.mains_questions;
CREATE POLICY "mains_questions_write"
  ON public.mains_questions FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "mains_rubrics_read" ON public.mains_rubrics;
CREATE POLICY "mains_rubrics_read"
  ON public.mains_rubrics FOR SELECT
  USING (
    public.is_editor_or_admin()
    OR EXISTS (
      SELECT 1 FROM public.mains_questions mq
      WHERE mq.id = mains_rubrics.mains_question_id AND mq.status = 'published'
    )
  );

DROP POLICY IF EXISTS "mains_rubrics_write" ON public.mains_rubrics;
CREATE POLICY "mains_rubrics_write"
  ON public.mains_rubrics FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "current_affairs_read" ON public.current_affairs_articles;
CREATE POLICY "current_affairs_read"
  ON public.current_affairs_articles FOR SELECT
  USING (status = 'published' OR public.is_editor_or_admin());

DROP POLICY IF EXISTS "current_affairs_write" ON public.current_affairs_articles;
CREATE POLICY "current_affairs_write"
  ON public.current_affairs_articles FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "daily_quizzes_read" ON public.daily_quizzes;
CREATE POLICY "daily_quizzes_read"
  ON public.daily_quizzes FOR SELECT
  USING (status = 'published' OR public.is_editor_or_admin());

DROP POLICY IF EXISTS "daily_quizzes_write" ON public.daily_quizzes;
CREATE POLICY "daily_quizzes_write"
  ON public.daily_quizzes FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

DROP POLICY IF EXISTS "daily_quiz_questions_read" ON public.daily_quiz_questions;
CREATE POLICY "daily_quiz_questions_read"
  ON public.daily_quiz_questions FOR SELECT
  USING (
    public.is_editor_or_admin()
    OR EXISTS (
      SELECT 1 FROM public.daily_quizzes dq
      WHERE dq.id = daily_quiz_questions.daily_quiz_id AND dq.status = 'published'
    )
  );

DROP POLICY IF EXISTS "daily_quiz_questions_write" ON public.daily_quiz_questions;
CREATE POLICY "daily_quiz_questions_write"
  ON public.daily_quiz_questions FOR ALL
  USING (public.is_editor_or_admin())
  WITH CHECK (public.is_editor_or_admin());

-- ============================================================================
-- 7. POLICIES: STRICT PRIVATE STUDENT OWNERSHIP (user_id = auth.uid())
-- ============================================================================

DROP POLICY IF EXISTS "test_attempts_own_only" ON public.test_attempts;
CREATE POLICY "test_attempts_own_only"
  ON public.test_attempts FOR ALL
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "submitted_answers_own_only" ON public.submitted_answers;
CREATE POLICY "submitted_answers_own_only"
  ON public.submitted_answers FOR ALL
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.test_attempts ta
      WHERE ta.id = submitted_answers.attempt_id AND ta.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "mains_submissions_own_only" ON public.mains_submissions;
CREATE POLICY "mains_submissions_own_only"
  ON public.mains_submissions FOR ALL
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "bookmarks_own_only" ON public.bookmarks;
CREATE POLICY "bookmarks_own_only"
  ON public.bookmarks FOR ALL
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "incorrect_notes_own_only" ON public.incorrect_answer_notes;
CREATE POLICY "incorrect_notes_own_only"
  ON public.incorrect_answer_notes FOR ALL
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "study_plans_own_only" ON public.study_plans;
CREATE POLICY "study_plans_own_only"
  ON public.study_plans FOR ALL
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "revision_schedules_own_only" ON public.revision_schedules;
CREATE POLICY "revision_schedules_own_only"
  ON public.revision_schedules FOR ALL
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "progress_records_own_only" ON public.progress_records;
CREATE POLICY "progress_records_own_only"
  ON public.progress_records FOR ALL
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "notifications_own_read_update" ON public.notifications;
CREATE POLICY "notifications_own_read_update"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "notifications_own_mark_read" ON public.notifications;
CREATE POLICY "notifications_own_mark_read"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "notifications_admin_insert" ON public.notifications;
CREATE POLICY "notifications_admin_insert"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin() OR user_id = (SELECT auth.uid()));

-- ============================================================================
-- 8. POLICIES: AUDIT LOGS (ADMIN READ ONLY; SERVICE ROLE / SERVER WRITES)
-- ============================================================================

DROP POLICY IF EXISTS "audit_logs_admin_select" ON public.audit_logs;
CREATE POLICY "audit_logs_admin_select"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- 9. SUPABASE STORAGE BUCKET & OBJECT RLS FOR STUDY MATERIALS
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'study-materials',
  'study-materials',
  FALSE,
  52428800,
  ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "study_materials_authenticated_read" ON storage.objects;
CREATE POLICY "study_materials_authenticated_read"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'study-materials');

DROP POLICY IF EXISTS "study_materials_editor_admin_insert" ON storage.objects;
CREATE POLICY "study_materials_editor_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'study-materials' AND public.is_editor_or_admin());

DROP POLICY IF EXISTS "study_materials_editor_admin_update" ON storage.objects;
CREATE POLICY "study_materials_editor_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'study-materials' AND public.is_editor_or_admin())
  WITH CHECK (bucket_id = 'study-materials' AND public.is_editor_or_admin());

DROP POLICY IF EXISTS "study_materials_editor_admin_delete" ON storage.objects;
CREATE POLICY "study_materials_editor_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'study-materials' AND public.is_editor_or_admin());
