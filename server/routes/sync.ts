import { Router } from 'express';
import { createUserSupabaseClient } from '../lib/supabase.ts';
import { requireAuth } from '../middleware/auth.ts';
import { syncPushSchema } from '../validators/schemas.ts';

export const syncRouter = Router();

syncRouter.post('/push', requireAuth, async (req, res) => {
  const parsed = syncPushSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid cloud sync payload.',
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

  const { attempts, revisionTasks, progressLogs } = parsed.data;
  let syncedAttempts = 0;
  let syncedTasks = 0;
  let syncedLogs = 0;

  if (attempts.length > 0) {
    const rows = attempts.map((a) => ({
      ...a,
      user_id: auth.userId,
      status: 'submitted',
      synced_at: new Date().toISOString(),
    }));
    const { error } = await client
      .from('test_attempts')
      .upsert(rows, { onConflict: 'user_id,client_attempt_id' });
    if (!error) syncedAttempts = rows.length;
  }

  if (revisionTasks.length > 0) {
    const rows = revisionTasks.map((t) => ({
      ...t,
      user_id: auth.userId,
    }));
    const { error } = await client
      .from('revision_schedules')
      .upsert(rows, { onConflict: 'user_id,client_task_id' });
    if (!error) syncedTasks = rows.length;
  }

  if (progressLogs.length > 0) {
    const rows = progressLogs.map((l) => ({
      ...l,
      user_id: auth.userId,
    }));
    const { error } = await client
      .from('progress_records')
      .upsert(rows, { onConflict: 'user_id,date_key' });
    if (!error) syncedLogs = rows.length;
  }

  const syncedAt = new Date().toISOString();
  await client
    .from('profiles')
    .update({ last_synced_at: syncedAt })
    .eq('id', auth.userId);

  res.json({
    syncedAt,
    counts: {
      attempts: syncedAttempts,
      revisionTasks: syncedTasks,
      progressLogs: syncedLogs,
    },
  });
});

syncRouter.get('/pull', requireAuth, async (req, res) => {
  const auth = req.auth!;
  const client = createUserSupabaseClient(auth.accessToken);
  if (!client) {
    res.status(503).json({ error: 'Supabase not configured on server.' });
    return;
  }

  const [attemptsRes, tasksRes, logsRes, bookmarksRes, mainsRes] = await Promise.all([
    client
      .from('test_attempts')
      .select('*')
      .eq('user_id', auth.userId)
      .order('completed_at', { ascending: false })
      .limit(100),
    client
      .from('revision_schedules')
      .select('*')
      .eq('user_id', auth.userId)
      .order('due_date', { ascending: true }),
    client
      .from('progress_records')
      .select('*')
      .eq('user_id', auth.userId)
      .order('date_key', { ascending: false })
      .limit(180),
    client.from('bookmarks').select('*').eq('user_id', auth.userId),
    client
      .from('mains_submissions')
      .select('*')
      .eq('user_id', auth.userId)
      .order('updated_at', { ascending: false })
      .limit(50),
  ]);

  res.json({
    pulledAt: new Date().toISOString(),
    attempts: attemptsRes.data ?? [],
    revisionTasks: tasksRes.data ?? [],
    progressLogs: logsRes.data ?? [],
    bookmarks: bookmarksRes.data ?? [],
    mainsSubmissions: mainsRes.data ?? [],
  });
});
