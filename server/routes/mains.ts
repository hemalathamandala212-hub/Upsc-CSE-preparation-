import { Router } from 'express';
import { generateMainsAnswerFeedback } from '../lib/gemini.ts';
import { createUserSupabaseClient, getSupabasePublic } from '../lib/supabase.ts';
import { requireAuth } from '../middleware/auth.ts';
import { aiRateLimiter } from '../middleware/security.ts';
import {
  mainsFeedbackRequestSchema,
  mainsSubmissionSchema,
} from '../validators/schemas.ts';

export const mainsRouter = Router();

mainsRouter.get('/questions', async (req, res) => {
  const client = getSupabasePublic();
  if (!client) {
    res.status(503).json({ error: 'Supabase not configured on server.' });
    return;
  }

  const paper = typeof req.query.paper === 'string' ? req.query.paper : null;
  let query = client
    .from('mains_questions')
    .select('*, mains_rubrics(*)')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(50);

  if (paper) query = query.eq('paper', paper);

  const { data, error } = await query;
  if (error) {
    res.status(500).json({ error: 'Failed to load Mains questions.' });
    return;
  }
  res.json({ questions: data ?? [] });
});

mainsRouter.get('/submissions', requireAuth, async (req, res) => {
  const auth = req.auth!;
  const client = createUserSupabaseClient(auth.accessToken);
  if (!client) {
    res.status(503).json({ error: 'Supabase not configured on server.' });
    return;
  }

  const { data, error } = await client
    .from('mains_submissions')
    .select('*')
    .eq('user_id', auth.userId)
    .order('updated_at', { ascending: false });

  if (error) {
    res.status(500).json({ error: 'Failed to load your Mains submissions.' });
    return;
  }
  res.json({ submissions: data ?? [] });
});

mainsRouter.put('/submissions/:clientId', requireAuth, async (req, res) => {
  const parsed = mainsSubmissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid Mains answer submission.',
      details: parsed.error.flatten(),
    });
    return;
  }

  const auth = req.auth!;
  const client = createUserSupabaseClient(auth.accessToken);
  if (!client) {
    res.status(503).json({ error: 'Supabase not configured on server.' });
    return;
  }

  const text = parsed.data.answer_text.trim();
  const wordCount = text ? text.split(/\s+/).length : 0;

  const { data, error } = await client
    .from('mains_submissions')
    .upsert(
      {
        client_submission_id: req.params.clientId,
        user_id: auth.userId,
        mains_question_id: parsed.data.mains_question_id ?? null,
        pyq_id: parsed.data.pyq_id ?? null,
        paper: parsed.data.paper,
        answer_text: parsed.data.answer_text,
        word_count: wordCount,
        time_spent_sec: parsed.data.time_spent_sec,
        submission_status: parsed.data.submission_status,
        self_evaluation_scores: parsed.data.self_evaluation_scores ?? null,
        submitted_at:
          parsed.data.submission_status === 'submitted' ? new Date().toISOString() : null,
      },
      { onConflict: 'user_id,client_submission_id' }
    )
    .select('*')
    .single();

  if (error) {
    res.status(500).json({ error: 'Failed to save Mains draft/submission.' });
    return;
  }

  res.json({ submission: data });
});

mainsRouter.post('/feedback', requireAuth, aiRateLimiter, async (req, res) => {
  const parsed = mainsFeedbackRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid AI feedback request.',
      details: parsed.error.flatten(),
    });
    return;
  }

  const wordCount = parsed.data.answerText.trim().split(/\s+/).length;
  try {
    const feedback = await generateMainsAnswerFeedback({
      ...parsed.data,
      wordCount,
    });
    res.json({ feedback });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'GEMINI_NOT_CONFIGURED') {
      res.status(503).json({
        error:
          'Optional AI feedback is unavailable because GEMINI_API_KEY is not configured on the backend server. You can still use the built-in Mains evaluation rubric.',
      });
      return;
    }
    res.status(502).json({
      error: 'AI evaluation service failed temporarily. Please try again later.',
    });
  }
});
