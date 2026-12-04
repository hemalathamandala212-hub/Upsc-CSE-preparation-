-- ============================================================================
-- Sankalp IAS — Phase 2 Seed Data 001: Roles, Permissions & Official UPSC Subjects
-- Idempotent: Safe to re-run without duplicating rows.
-- ============================================================================

-- 1. Roles
INSERT INTO public.roles (name, description) VALUES
  ('student', 'UPSC aspirant with access to published study content and private progress/attempts/planner'),
  ('editor', 'Content editor allowed to author, import, and publish study modules, questions, PYQs, and current affairs'),
  ('admin', 'Platform administrator with full content governance, analytics, audit log, and user role management')
ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;

-- 2. Permissions
INSERT INTO public.permissions (code, description) VALUES
  ('content:read_published', 'Read published textbooks, quizzes, PYQs, mocks, and current affairs'),
  ('content:write_draft', 'Create and edit draft study modules, questions, PYQs, and current affairs'),
  ('content:publish', 'Publish, schedule, or unpublish educational content'),
  ('users:manage_roles', 'Assign and revoke user roles and account status'),
  ('audit:read', 'Inspect platform security and content publication audit logs'),
  ('personal:manage_own', 'Manage own attempts, bookmarks, Mains drafts, planner, and progress')
ON CONFLICT (code) DO UPDATE SET description = EXCLUDED.description;

-- 3. Role -> Permission Mapping
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON (
  (r.name = 'student' AND p.code IN ('content:read_published', 'personal:manage_own')) OR
  (r.name = 'editor' AND p.code IN ('content:read_published', 'content:write_draft', 'content:publish', 'personal:manage_own')) OR
  (r.name = 'admin' AND p.code IN ('content:read_published', 'content:write_draft', 'content:publish', 'users:manage_roles', 'audit:read', 'personal:manage_own'))
)
ON CONFLICT DO NOTHING;

-- 4. Core UPSC Subjects (Prelims, CSAT, Mains Essay, GS I-IV, Major Optionals)
INSERT INTO public.subjects (slug, name, exam_stage, gs_paper, is_optional, sort_order) VALUES
  ('history', 'History & Indian Heritage', 'all', 'GS-I', FALSE, 1),
  ('art-culture', 'Art & Culture', 'all', 'GS-I', FALSE, 2),
  ('geography', 'Indian & World Geography', 'all', 'GS-I', FALSE, 3),
  ('indian-society', 'Indian Society', 'mains', 'GS-I', FALSE, 4),
  ('polity', 'Indian Polity & Constitution', 'all', 'GS-II', FALSE, 5),
  ('governance', 'Governance & Social Justice', 'all', 'GS-II', FALSE, 6),
  ('international-relations', 'International Relations', 'all', 'GS-II', FALSE, 7),
  ('economy', 'Indian Economy', 'all', 'GS-III', FALSE, 8),
  ('environment', 'Environment, Ecology & Disaster Management', 'all', 'GS-III', FALSE, 9),
  ('science-tech', 'Science & Technology', 'all', 'GS-III', FALSE, 10),
  ('internal-security', 'Internal Security', 'mains', 'GS-III', FALSE, 11),
  ('ethics', 'Ethics, Integrity & Aptitude', 'mains', 'GS-IV', FALSE, 12),
  ('csat', 'CSAT (Comprehension, Reasoning & Numeracy)', 'csat', 'CSAT', FALSE, 13),
  ('essay', 'Essay Paper', 'mains', 'Essay', FALSE, 14),
  ('current-affairs', 'Current Affairs & Contemporary Issues', 'all', 'Prelims', FALSE, 15),
  ('opt-psir', 'Political Science & International Relations (Optional)', 'optional', 'Optional', TRUE, 101),
  ('opt-sociology', 'Sociology (Optional)', 'optional', 'Optional', TRUE, 102),
  ('opt-geography', 'Geography (Optional)', 'optional', 'Optional', TRUE, 103),
  ('opt-history', 'History (Optional)', 'optional', 'Optional', TRUE, 104),
  ('opt-pub-admin', 'Public Administration (Optional)', 'optional', 'Optional', TRUE, 105),
  ('opt-anthropology', 'Anthropology (Optional)', 'optional', 'Optional', TRUE, 106),
  ('opt-economics', 'Economics (Optional)', 'optional', 'Optional', TRUE, 107),
  ('opt-philosophy', 'Philosophy (Optional)', 'optional', 'Optional', TRUE, 108)
ON CONFLICT (slug) DO UPDATE
  SET name = EXCLUDED.name,
      exam_stage = EXCLUDED.exam_stage,
      gs_paper = EXCLUDED.gs_paper,
      is_optional = EXCLUDED.is_optional,
      sort_order = EXCLUDED.sort_order;
