import { Router } from 'express';
import { getSupabaseAdmin } from '../lib/supabase.ts';
import { requireCronSecret } from '../middleware/auth.ts';
import { writeAuditLog } from '../middleware/security.ts';

export const cronRouter = Router();

cronRouter.post('/publish-scheduled', requireCronSecret, async (req, res) => {
  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured.' });
    return;
  }

  const nowIso = new Date().toISOString();

  const [caRes, quizRes] = await Promise.all([
    admin
      .from('current_affairs_articles')
      .update({ status: 'published', published_at: nowIso })
      .eq('status', 'scheduled')
      .lte('scheduled_for', nowIso)
      .select('id, title'),
    admin
      .from('daily_quizzes')
      .update({ status: 'published', published_at: nowIso })
      .eq('status', 'scheduled')
      .lte('scheduled_for', nowIso)
      .select('id, title'),
  ]);

  const publishedArticles = caRes.data ?? [];
  const publishedQuizzes = quizRes.data ?? [];

  for (const item of publishedArticles) {
    await admin.from('content_publication_history').insert({
      entity_type: 'current_affair',
      entity_id: item.id,
      action: 'published',
      previous_status: 'scheduled',
      new_status: 'published',
      notes: 'Published automatically by scheduled cron job',
    });
  }

  await writeAuditLog({
    actorId: null,
    action: 'CRON_PUBLISH_SCHEDULED',
    resourceType: 'scheduler',
    req,
    metadata: {
      articlesCount: publishedArticles.length,
      quizzesCount: publishedQuizzes.length,
    },
  });

  res.json({
    ranAt: nowIso,
    publishedArticlesCount: publishedArticles.length,
    publishedQuizzesCount: publishedQuizzes.length,
  });
});
