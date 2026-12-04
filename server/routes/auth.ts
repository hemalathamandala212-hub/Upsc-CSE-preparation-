import { Router } from 'express';
import { createUserSupabaseClient } from '../lib/supabase.ts';
import { requireAuth } from '../middleware/auth.ts';
import { profileUpdateSchema } from '../validators/schemas.ts';

export const authRouter = Router();

authRouter.get('/me', requireAuth, async (req, res) => {
  const auth = req.auth!;
  const client = createUserSupabaseClient(auth.accessToken);
  if (!client) {
    res.status(503).json({ error: 'Supabase not configured on server.' });
    return;
  }

  const { data: profile, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', auth.userId)
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: 'Failed to load user profile.' });
    return;
  }

  res.json({
    user: {
      id: auth.userId,
      email: auth.email,
      roles: auth.roles,
    },
    profile,
  });
});

authRouter.patch('/profile', requireAuth, async (req, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid profile update payload.',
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

  const { data, error } = await client
    .from('profiles')
    .update(parsed.data)
    .eq('id', auth.userId)
    .select('*')
    .single();

  if (error) {
    res.status(400).json({ error: 'Unable to update profile.' });
    return;
  }

  res.json({ profile: data });
});
