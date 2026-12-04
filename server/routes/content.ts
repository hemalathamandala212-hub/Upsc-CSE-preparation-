import { Router } from 'express';
import { getSupabasePublic } from '../lib/supabase.ts';

export const contentRouter = Router();

contentRouter.get('/subjects', async (_req, res) => {
  const client = getSupabasePublic();
  if (!client) {
    res.status(503).json({ error: 'Supabase not configured on server.' });
    return;
  }
  const { data, error } = await client
    .from('subjects')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) {
    res.status(500).json({ error: 'Failed to load subjects.' });
    return;
  }
  res.json({ subjects: data ?? [] });
});

contentRouter.get('/pyqs', async (req, res) => {
  const client = getSupabasePublic();
  if (!client) {
    res.status(503).json({ error: 'Supabase not configured on server.' });
    return;
  }

  let query = client
    .from('official_pyqs')
    .select('*')
    .eq('status', 'published')
    .order('exam_year', { ascending: false })
    .limit(100);

  if (req.query.year) {
    const y = Number(req.query.year);
    if (!Number.isNaN(y)) query = query.eq('exam_year', y);
  }
  if (typeof req.query.stage === 'string' && req.query.stage !== 'all') {
    query = query.eq('exam_stage', req.query.stage);
  }
  if (typeof req.query.subjectId === 'string' && req.query.subjectId !== 'all') {
    query = query.eq('subject_id', req.query.subjectId);
  }

  const { data, error } = await query;
  if (error) {
    res.status(500).json({ error: 'Failed to fetch PYQs.' });
    return;
  }
  res.json({ pyqs: data ?? [] });
});

contentRouter.get('/current-affairs', async (req, res) => {
  const client = getSupabasePublic();
  if (!client) {
    res.status(503).json({ error: 'Supabase not configured on server.' });
    return;
  }

  let query = client
    .from('current_affairs_articles')
    .select('*')
    .eq('status', 'published')
    .order('publication_date', { ascending: false })
    .limit(50);

  if (typeof req.query.category === 'string' && req.query.category !== 'All') {
    query = query.eq('category', req.query.category);
  }
  if (typeof req.query.gsPaper === 'string' && req.query.gsPaper !== 'All') {
    query = query.eq('gs_paper', req.query.gsPaper);
  }

  const { data, error } = await query;
  if (error) {
    res.status(500).json({ error: 'Failed to load current affairs.' });
    return;
  }
  res.json({ articles: data ?? [] });
});

contentRouter.get('/daily-quizzes', async (_req, res) => {
  const client = getSupabasePublic();
  if (!client) {
    res.status(503).json({ error: 'Supabase not configured on server.' });
    return;
  }

  const { data, error } = await client
    .from('daily_quizzes')
    .select(
      '*, daily_quiz_questions(question_order, questions(id, prompt, statements, textbook_ref, difficulty, question_options(*), question_explanations(*)))'
    )
    .eq('status', 'published')
    .order('quiz_date', { ascending: false })
    .limit(14);

  if (error) {
    res.status(500).json({ error: 'Failed to load daily quizzes.' });
    return;
  }
  res.json({ dailyQuizzes: data ?? [] });
});

contentRouter.get('/mocks', async (_req, res) => {
  const client = getSupabasePublic();
  if (!client) {
    res.status(503).json({ error: 'Supabase not configured on server.' });
    return;
  }

  const { data, error } = await client
    .from('mock_examinations')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (error) {
    res.status(500).json({ error: 'Failed to load mock examinations.' });
    return;
  }
  res.json({ mocks: data ?? [] });
});
