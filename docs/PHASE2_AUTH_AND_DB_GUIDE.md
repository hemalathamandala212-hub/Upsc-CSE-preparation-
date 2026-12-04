# Phase 2: Database Migration & Authentication Integration Design

## 1. Safe Database Migration Instructions

Do **not** paste secrets or service-role keys into source code or Git commits. Apply the migration in your Supabase project using either the **Supabase Dashboard SQL Editor** or the **Supabase CLI**:

### Option A: Supabase Dashboard SQL Editor (No CLI Required)
1. Open your Supabase Project → **SQL Editor**.
2. Create a new query, paste the contents of `supabase/migrations/202612040001_init_schema.sql`, and click **Run**.
3. Verify tables, constraints, and indexes were created under **Table Editor** / **Database → Tables**.
4. Run `supabase/migrations/202612040002_rls_and_storage.sql` to enable Row Level Security, create RBAC helper functions, register the `on_auth_user_created` signup trigger, and provision the `study-materials` private storage bucket.
5. Run `supabase/seed/001_roles_and_subjects.sql` to seed `student` / `editor` / `admin` roles, permissions, and core UPSC subjects.

### Option B: Supabase CLI
```bash
supabase link --project-ref <your-project-ref>
supabase db push
psql "$DATABASE_URL" -f supabase/seed/001_roles_and_subjects.sql
```

### Bootstrapping the First Administrator Account
1. Register your initial user via the app's email/password signup (or Supabase Dashboard → **Authentication → Users**).
2. In the Supabase SQL Editor, grant the `admin` role strictly to that verified user ID:
```sql
INSERT INTO public.user_roles (user_id, role_id)
SELECT '<YOUR_AUTH_USER_UUID>', id FROM public.roles WHERE name = 'admin'
ON CONFLICT DO NOTHING;
```

---

## 2. Authentication & RBAC Integration Design

### A. Credential & Session Architecture
- **Auth Provider:** Supabase Auth (`email` + `password` enabled initially; email confirmation enabled).
- **Zero Plaintext Passwords:** Passwords never enter `public.profiles` or custom Express tables; Supabase Auth manages password hashing (`scrypt`/`bcrypt`) and issues signed JWT access tokens + refresh tokens.
- **GitHub Pages Compatibility:** `emailRedirectTo` and password reset `redirectTo` resolve dynamically using `window.location.origin + import.meta.env.BASE_URL` so verification links and recovery callbacks work cleanly on both `http://localhost:3000/` and `https://<user>.github.io/<repo>/`.

### B. Auth Lifecycle Flows
1. **Registration:** `supabase.auth.signUp({ email, password, options: { data: { full_name }, emailRedirectTo } })` → DB trigger `handle_new_user()` creates `public.profiles` and assigns the default `student` role in `public.user_roles`.
2. **Email Verification:** Unverified users see a clear verification prompt with a one-click resend action (`supabase.auth.resend({ type: 'signup', email })`).
3. **Login:** `supabase.auth.signInWithPassword({ email, password })` → hydrates session + fetches user profile and assigned roles from `/api/v1/auth/me` (or Supabase RLS-protected `profiles` + `user_roles`).
4. **Password Reset:** `supabase.auth.resetPasswordForEmail(email, { redirectTo })` → detects `PASSWORD_RECOVERY` auth event via `onAuthStateChange` and prompts for `supabase.auth.updateUser({ password })`.
5. **Secure Logout:** `supabase.auth.signOut()` clears Supabase session tokens and resets in-memory user/role state while keeping cached public study packs intact in IndexedDB (personal cloud-synced data is scoped per `user_id` or cleared on explicit account switch).

### C. Frontend Session & Protected Views
- **Offline-First Preservation:** Existing `sankalp_upsc_db` IndexedDB functionality continues to work seamlessly when offline or before cloud sync.
- **Auth Context (`AuthProvider`):** Exposes `{ user, profile, roles, session, loading, signIn, signUp, signOut, resetPassword }`.
- **Protected Routes / Gates:**
  - `Profile & Cloud Sync`, `Mains Answer Submissions`, and `Personalized Planner` require an authenticated student session for cloud persistence (with clear sign-in prompt if unauthenticated).
  - `Admin & Content Editor Workspace` requires `roles.includes('admin') || roles.includes('editor')`, enforced both in the UI guard and server-side on every Express API route and Postgres RLS policy.

### D. Express Backend JWT Verification & RBAC Middleware
- Frontend sends `Authorization: Bearer <access_token>` to `VITE_API_BASE_URL`.
- Express `requireAuth` middleware validates the JWT via Supabase (`supabase.auth.getUser(token)` or JWKS verification), resolves `req.user` + roles from `public.user_roles`, and rejects invalid/expired tokens with `401`.
- `requireRole(['admin', 'editor'])` middleware enforces endpoint-level RBAC (`403 Forbidden` otherwise) and logs privileged mutations to `public.audit_logs`.
- All student-scoped Express endpoints either forward the user JWT to a user-scoped Supabase client (enforcing RLS) or filter strictly by verified `req.user.id`.
