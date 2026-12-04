import { Router } from 'express';
import { createUserSupabaseClient, getSupabasePublic } from '../lib/supabase.ts';
import { requireAuth } from '../middleware/auth.ts';
import { submitAttemptSchema } from '../validators/schemas.ts';

export const prelimsRouter = Router();

prelimsRouter.get('/questions', async (req, res) => {
  const client = getSupabasePublic();
  if (!client) {
    res.status(503).json({ error: 'Supabase not configured on server.' });
    return;
  }

  const track = String(req.query.track || 'prelims_gs');
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 25)));
  const subjectId = typeof req.query.subjectId === 'string' ? req.query.subjectId : null;
  const csatSection = typeof req.query.csatSection === 'string' ? req.query.csatSection : null;

  let query = client
    .from('questions')
    .select(
      'id, subject_id, topic_id, exam_track, csat_section, difficulty, content_origin, passage_text, prompt, statements, positive_marks, negative_marks, textbook_ref, question_options(option_index, option_label, option_text, is_correct), question_explanations(explanation_text, elimination_tip)'
    )
    .eq('status', 'published')
    .eq('exam_track', track)
    .limit(limit);

  if (subjectId) query = query.eq('subject_id', subjectId);
  if (csatSection) query = query.eq('csat_section', csatSection);

  const { data, error } = await query;
  if (error) {
    res.status(500).json({ error: 'Failed to fetch questions.' });
    return;
  }

  res.json({ questions: data ?? [] });
});

prelimsRouter.post('/attempts', requireAuth, async (req, res) => {
  const parsed = submitAttemptSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid test attempt submission.',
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

  const payload = parsed.data;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  let score = 0;

  const bySubject = new Map<
    string,
    { correct: number; incorrect: number; unattempted: number; marks: number; maxMarks: number }
  >();

  for (const q of payload.questions) {
    const bucket = bySubject.get(q.subject) ?? {
      correct: 0,
      incorrect: 0,
      unattempted: 0,
      marks: 0,
      maxMarks: 0,
    };
    bucket.maxMarks += payload.positive_mark;
    const selected = payload.answers[q.id];
    if (selected === undefined || selected === null) {
      unattemptedCount += 1;
      bucket.unattempted += 1;
    } else if (selected === q.correctIndex) {
      correctCount += 1;
      score += payload.positive_mark;
      bucket.correct += 1;
      bucket.marks += payload.positive_mark;
    } else {
      incorrectCount += 1;
      score -= payload.negative_mark;
      bucket.incorrect += 1;
      bucket.marks -= payload.negative_mark;
    }
    bySubject.set(q.subject, bucket);
  }

  const maxMarks = Math.round(payload.questions.length * payload.positive_mark * 100) / 100;
  const roundedScore = Math.round(score * 100) / 100;
  const attempted = correctCount + incorrectCount;
  const accuracyPct = attempted === 0 ? 0 : Math.round((correctCount / attempted) * 100);
  const subjectBreakdown = Array.from(bySubject.entries()).map(([subject, s]) => ({
    subject,
    ...s,
    marks: Math.round(s.marks * 100) / 100,
    maxMarks: Math.round(s.maxMarks * 100) / 100,
    accuracyPct:
      s.correct + s.incorrect === 0
        ? 0
        : Math.round((s.correct / (s.correct + s.incorrect)) * 100),
  }));

  const { data: attemptRow, error } = await client
    .from('test_attempts')
    .upsert(
      {
        client_attempt_id: payload.client_attempt_id,
        user_id: auth.userId,
        mock_exam_id: payload.mock_exam_id ?? null,
        test_title: payload.test_title,
        attempt_mode: payload.attempt_mode,
        status: 'submitted',
        started_at: payload.started_at,
        completed_at: payload.completed_at,
        duration_used_sec: payload.duration_used_sec,
        score: roundedScore,
        max_marks: maxMarks,
        correct_count: correctCount,
        incorrect_count: incorrectCount,
        unattempted_count: unattemptedCount,
        accuracy_pct: accuracyPct,
        subject_breakdown: subjectBreakdown,
        marked_for_review: payload.marked_for_review,
      },
      { onConflict: 'user_id,client_attempt_id' }
    )
    .select('*')
    .single();

  if (error) {
    res.status(500).json({ error: 'Failed to persist test attempt.' });
    return;
  }

  res.status(201).json({ attempt: attemptRow });
});
