import { Router } from 'express';
import { getSupabaseAdmin } from '../lib/supabase.ts';
import { requireAuth, requireRole } from '../middleware/auth.ts';
import { adminRateLimiter, writeAuditLog } from '../middleware/security.ts';
import {
  adminBulkImportQuestionsSchema,
  adminCreateCurrentAffairSchema,
  adminCreatePyqSchema,
  adminCreateQuestionSchema,
  adminRoleUpdateSchema,
} from '../validators/schemas.ts';

export const adminRouter = Router();

adminRouter.use(adminRateLimiter, requireAuth, requireRole('editor', 'admin'));

adminRouter.get('/analytics', async (_req, res) => {
  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({
      error: 'SUPABASE_SERVICE_ROLE_KEY is required on backend for admin analytics.',
    });
    return;
  }

  const [usersRes, questionsRes, pyqsRes, caRes, attemptsRes, mainsRes] =
    await Promise.all([
      admin.from('profiles').select('id', { count: 'exact', head: true }),
      admin.from('questions').select('id', { count: 'exact', head: true }),
      admin.from('official_pyqs').select('id', { count: 'exact', head: true }),
      admin.from('current_affairs_articles').select('id', { count: 'exact', head: true }),
      admin.from('test_attempts').select('id', { count: 'exact', head: true }),
      admin.from('mains_submissions').select('id', { count: 'exact', head: true }),
    ]);

  res.json({
    counts: {
      users: usersRes.count ?? 0,
      questions: questionsRes.count ?? 0,
      officialPyqs: pyqsRes.count ?? 0,
      currentAffairs: caRes.count ?? 0,
      testAttempts: attemptsRes.count ?? 0,
      mainsSubmissions: mainsRes.count ?? 0,
    },
  });
});

adminRouter.get('/users', requireRole('admin'), async (_req, res) => {
  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured.' });
    return;
  }

  const { data, error } = await admin
    .from('profiles')
    .select('id, email, full_name, account_status, created_at, user_roles(roles(name))')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    res.status(500).json({ error: 'Failed to load user directory.' });
    return;
  }
  res.json({ users: data ?? [] });
});

adminRouter.patch('/users/:userId/roles', requireRole('admin'), async (req, res) => {
  const parsed = adminRoleUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid roles payload.', details: parsed.error.flatten() });
    return;
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured.' });
    return;
  }

  const targetUserId = String(req.params.userId);
  const { data: roleRows, error: rolesErr } = await admin
    .from('roles')
    .select('id, name')
    .in('name', parsed.data.roles);

  if (rolesErr || !roleRows || roleRows.length === 0) {
    res.status(400).json({ error: 'Requested roles could not be resolved.' });
    return;
  }

  await admin.from('user_roles').delete().eq('user_id', targetUserId);
  const inserts = roleRows.map((r) => ({
    user_id: targetUserId,
    role_id: r.id,
    assigned_by: req.auth!.userId,
  }));
  const { error: insertErr } = await admin.from('user_roles').insert(inserts);

  if (insertErr) {
    res.status(500).json({ error: 'Failed to update user roles.' });
    return;
  }

  await writeAuditLog({
    actorId: req.auth!.userId,
    action: 'UPDATE_USER_ROLES',
    resourceType: 'user_roles',
    resourceId: targetUserId,
    req,
    metadata: { roles: parsed.data.roles },
  });

  res.json({ userId: targetUserId, roles: parsed.data.roles });
});

adminRouter.post('/questions', async (req, res) => {
  const parsed = adminCreateQuestionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid question payload.', details: parsed.error.flatten() });
    return;
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured.' });
    return;
  }

  const q = parsed.data;
  if (q.correct_index >= q.options.length) {
    res.status(400).json({ error: 'correct_index exceeds provided options count.' });
    return;
  }

  const { data: createdQ, error: qErr } = await admin
    .from('questions')
    .insert({
      subject_id: q.subject_id,
      topic_id: q.topic_id ?? null,
      exam_track: q.exam_track,
      csat_section: q.csat_section ?? null,
      difficulty: q.difficulty,
      content_origin: q.content_origin,
      passage_text: q.passage_text ?? null,
      prompt: q.prompt,
      statements: q.statements,
      textbook_ref: q.textbook_ref ?? null,
      status: q.status,
      published_at: q.status === 'published' ? new Date().toISOString() : null,
      created_by: req.auth!.userId,
      updated_by: req.auth!.userId,
    })
    .select('*')
    .single();

  if (qErr || !createdQ) {
    res.status(500).json({ error: 'Failed to insert question.' });
    return;
  }

  const labels = ['A', 'B', 'C', 'D', 'E'] as const;
  const optionRows = q.options.map((text, idx) => ({
    question_id: createdQ.id,
    option_index: idx,
    option_label: labels[idx],
    option_text: text,
    is_correct: idx === q.correct_index,
  }));

  await admin.from('question_options').insert(optionRows);
  await admin.from('question_explanations').insert({
    question_id: createdQ.id,
    explanation_text: q.explanation_text,
    elimination_tip: q.elimination_tip ?? null,
    updated_by: req.auth!.userId,
  });

  await admin.from('content_publication_history').insert({
    entity_type: 'question',
    entity_id: createdQ.id,
    action: q.status === 'published' ? 'published' : 'created',
    new_status: q.status,
    actor_id: req.auth!.userId,
  });

  res.status(201).json({ question: createdQ });
});

adminRouter.post('/questions/import', async (req, res) => {
  const parsed = adminBulkImportQuestionsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Bulk question validation failed.',
      details: parsed.error.flatten(),
    });
    return;
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured.' });
    return;
  }

  const labels = ['A', 'B', 'C', 'D', 'E'] as const;
  let importedCount = 0;

  for (const q of parsed.data.questions) {
    if (q.correct_index >= q.options.length) continue;

    const { data: createdQ, error } = await admin
      .from('questions')
      .insert({
        subject_id: q.subject_id,
        topic_id: q.topic_id ?? null,
        exam_track: q.exam_track,
        csat_section: q.csat_section ?? null,
        difficulty: q.difficulty,
        content_origin: q.content_origin,
        passage_text: q.passage_text ?? null,
        prompt: q.prompt,
        statements: q.statements,
        textbook_ref: q.textbook_ref ?? null,
        status: q.status,
        published_at: q.status === 'published' ? new Date().toISOString() : null,
        created_by: req.auth!.userId,
        updated_by: req.auth!.userId,
      })
      .select('id')
      .single();

    if (error || !createdQ) continue;

    await admin.from('question_options').insert(
      q.options.map((text, idx) => ({
        question_id: createdQ.id,
        option_index: idx,
        option_label: labels[idx],
        option_text: text,
        is_correct: idx === q.correct_index,
      }))
    );

    await admin.from('question_explanations').insert({
      question_id: createdQ.id,
      explanation_text: q.explanation_text,
      elimination_tip: q.elimination_tip ?? null,
      updated_by: req.auth!.userId,
    });

    importedCount += 1;
  }

  await writeAuditLog({
    actorId: req.auth!.userId,
    action: 'BULK_IMPORT_QUESTIONS',
    resourceType: 'questions',
    req,
    metadata: { requested: parsed.data.questions.length, imported: importedCount },
  });

  res.status(201).json({ importedCount });
});

adminRouter.post('/pyqs', async (req, res) => {
  const parsed = adminCreatePyqSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid PYQ payload.', details: parsed.error.flatten() });
    return;
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured.' });
    return;
  }

  const p = parsed.data;
  const { data, error } = await admin
    .from('official_pyqs')
    .insert({
      ...p,
      published_at: p.status === 'published' ? new Date().toISOString() : null,
      created_by: req.auth!.userId,
      updated_by: req.auth!.userId,
    })
    .select('*')
    .single();

  if (error || !data) {
    res.status(500).json({ error: 'Failed to create official PYQ record.' });
    return;
  }

  await writeAuditLog({
    actorId: req.auth!.userId,
    action: 'CREATE_OFFICIAL_PYQ',
    resourceType: 'official_pyqs',
    resourceId: data.id,
    req,
  });

  res.status(201).json({ pyq: data });
});

adminRouter.post('/current-affairs', async (req, res) => {
  const parsed = adminCreateCurrentAffairSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid current affairs article payload.',
      details: parsed.error.flatten(),
    });
    return;
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured.' });
    return;
  }

  const article = parsed.data;
  const { data, error } = await admin
    .from('current_affairs_articles')
    .insert({
      ...article,
      published_at: article.status === 'published' ? new Date().toISOString() : null,
      created_by: req.auth!.userId,
      updated_by: req.auth!.userId,
    })
    .select('*')
    .single();

  if (error || !data) {
    res.status(500).json({ error: 'Failed to save current affairs article.' });
    return;
  }

  await admin.from('content_publication_history').insert({
    entity_type: 'current_affair',
    entity_id: data.id,
    action: article.status === 'published' ? 'published' : article.status === 'scheduled' ? 'scheduled' : 'created',
    new_status: article.status,
    actor_id: req.auth!.userId,
  });

  res.status(201).json({ article: data });
});

adminRouter.patch('/content/:entityType/:id/status', async (req, res) => {
  const entityType = String(req.params.entityType);
  const id = String(req.params.id);
  const nextStatus = String(req.body?.status || '');

  const tableMap: Record<string, string> = {
    question: 'questions',
    official_pyq: 'official_pyqs',
    current_affair: 'current_affairs_articles',
    mock_examination: 'mock_examinations',
    daily_quiz: 'daily_quizzes',
  };
  const table = tableMap[entityType];
  if (!table || !['draft', 'published', 'unpublished', 'archived'].includes(nextStatus)) {
    res.status(400).json({ error: 'Invalid content entity type or target status.' });
    return;
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured.' });
    return;
  }

  const { data, error } = await admin
    .from(table)
    .update({
      status: nextStatus,
      published_at: nextStatus === 'published' ? new Date().toISOString() : undefined,
      updated_by: req.auth!.userId,
    })
    .eq('id', id)
    .select('id, status')
    .single();

  if (error || !data) {
    res.status(404).json({ error: 'Content item not found or update failed.' });
    return;
  }

  await admin.from('content_publication_history').insert({
    entity_type: entityType,
    entity_id: id,
    action: nextStatus === 'published' ? 'published' : nextStatus === 'unpublished' ? 'unpublished' : 'updated',
    new_status: nextStatus,
    actor_id: req.auth!.userId,
  });

  res.json({ item: data });
});

adminRouter.get('/audit-logs', requireRole('admin'), async (_req, res) => {
  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured.' });
    return;
  }

  const { data, error } = await admin
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    res.status(500).json({ error: 'Failed to load audit logs.' });
    return;
  }
  res.json({ logs: data ?? [] });
});
