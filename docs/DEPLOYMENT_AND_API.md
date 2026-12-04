# Sankalp IAS — Deployment, Environment & API Reference

This repository supports a split production architecture while preserving the existing GitHub Pages static site and offline-first IndexedDB PWA:

- **Frontend (Static PWA)**: React 19 + Vite + Tailwind CSS + Workbox PWA + IndexedDB (`dist/`), deployed via `.github/workflows/deploy.yml` to **GitHub Pages**.
- **Backend (REST API)**: Node.js + Express + TypeScript (`server/index.ts`), deployable to any Node host you choose later (for example Render or Google Cloud Run). GitHub Pages serves static files only and never hosts Express or secrets.
- **Database, Auth & Storage**: PostgreSQL + Supabase Auth + Supabase Storage (`study-materials` private bucket) with Row Level Security.

---

## 1. Environment Variables

### Frontend Build Variables (safe for browser / GitHub Actions `vars`)
Set these in `.env` locally or as GitHub repository **Variables** (`vars.*`) for GitHub Pages builds:
- `VITE_SUPABASE_URL` — Your Supabase project URL.
- `VITE_SUPABASE_ANON_KEY` — Your Supabase public `anon` key (never the service-role key).
- `VITE_API_BASE_URL` — Base URL of your deployed Express API (e.g., `https://api.example.com`). Leave empty when running full-stack locally on port `3000` or in pure offline/preview mode.

### Backend Runtime Variables (server-side only — never expose to frontend)
- `PORT` — API listen port (default `4000` in standalone `server/index.ts`; AI Studio dev server mounts both frontend and API on `3000`).
- `SUPABASE_URL` — Supabase project URL.
- `SUPABASE_ANON_KEY` — Supabase `anon` key for user-scoped JWT verification.
- `SUPABASE_SERVICE_ROLE_KEY` — Privileged key used strictly for admin/cron server routes and signed storage URLs.
- `CORS_ORIGIN` — Comma-separated allowed origins (e.g., `https://hemalathamandala212-hub.github.io`).
- `CRON_SECRET` — Shared secret required in `x-cron-secret` header for scheduled publishing.
- `GEMINI_API_KEY` — Optional server-side key for Mains AI-assisted answer feedback.

---

## 2. Database Setup & Migrations

1. Apply `/supabase/migrations/202612040001_init_schema.sql` in the Supabase SQL Editor (or `supabase db push`).
2. Apply `/supabase/migrations/202612040002_rls_and_storage.sql`.
3. Apply `/supabase/seed/001_roles_and_subjects.sql`.
4. Bootstrap your first administrator in SQL by updating an existing user's role in `public.user_roles` (every new signup defaults to `student`).

See `/docs/PHASE2_AUTH_AND_DB_GUIDE.md` for full SQL verification and storage setup instructions.

---

## 3. Running Locally & Testing

```bash
# Install dependencies
npm install

# Run full-stack development server (Vite + Express API on port 3000)
npm run dev

# Run standalone API server (default PORT=4000)
npm run start:server

# Type-check frontend and backend
npm run lint

# Run unit and API integration tests
npm test

# Build static frontend for GitHub Pages (outputs to dist/)
npm run build
```

---

## 4. API Endpoints

### Health & Auth
- `GET /health` — Service status and capability flags (`supabaseAuthConfigured`, `supabaseAdminConfigured`, `databaseReachable`, `aiMainsFeedbackConfigured`).
- `GET /api/v1/auth/me` — Authenticated user profile and assigned RBAC role (`Authorization: Bearer <jwt>`).
- `PATCH /api/v1/auth/me` — Update current user's display name, target exam year, optional subject, or daily goal minutes.

### Prelims & CSAT
- `POST /api/v1/prelims/attempts` — Server-validated mock/practice scoring (`+2 / -0.66` GS, `+2.5 / -0.83` CSAT), persisted to `test_attempts`, `attempt_answers`, and `incorrect_notebook`.
- `GET /api/v1/prelims/incorrect-notebook` — Fetch user's unresolved/resolved incorrect question entries.
- `PATCH /api/v1/prelims/incorrect-notebook/:id` — Toggle resolution or save personal review note.

### Mains Answer Writing
- `GET /api/v1/mains/questions` — Fetch published Mains practice questions and rubrics.
- `GET /api/v1/mains/submissions` — Fetch user's Mains answer submissions and drafts.
- `PUT /api/v1/mains/submissions/:clientId` — Idempotently save autosaved draft or final submitted Mains answer with server-computed word count.
- `POST /api/v1/mains/feedback` — Generate structured rubric-aligned AI feedback using server-side Gemini SDK (strictly optional, never replaces mentor evaluation).

### Content, Sync & Admin
- `GET /api/v1/content/overview` — Public published subjects, PYQs, and current affairs feed.
- `POST /api/v1/sync/push` — Idempotent offline-outbox batch synchronization (`client_mutation_id`).
- `GET /api/v1/admin/analytics` — Editor/Admin platform metrics (`editor` or `admin` role required).
- `POST /api/v1/admin/questions/bulk-import` — Zod-validated bulk JSON question import (`editor` or `admin`).
- `POST /api/v1/admin/current-affairs` — Publish or schedule current affairs articles (`editor` or `admin`).
- `PATCH /api/v1/admin/users/:userId/role` — Assign roles (`admin` only, audited).
- `GET /api/v1/admin/audit-logs` — Inspect admin/editor audit trail (`admin` only).
- `POST /api/v1/cron/publish-scheduled` — Trigger scheduled current affairs publication (`x-cron-secret` header required).

---

## 5. Backups & Disaster Recovery

- **Supabase PostgreSQL**: Enable daily automated Point-in-Time Recovery (PITR) / daily snapshots in the Supabase Dashboard (`Database → Backups`). Before running schema migrations in production, export a schema + data dump via `pg_dump`.
- **IndexedDB Local Resilience**: Aspirant study goals, streaks, bookmarks, incorrect-answer notes, Mains drafts, and forum outbox records persist locally on-device and sync idempotently via `/api/v1/sync/push` when connectivity resumes.
