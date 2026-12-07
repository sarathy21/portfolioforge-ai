# PortfolioForge AI

PortfolioForge AI is a multi-user, AI-powered career portfolio platform that transforms PDF resumes into structured portfolio data and customizable portfolio websites.

**Live Production**: [https://portfolioforge.sarathy.me](https://portfolioforge.sarathy.me)

---

## Architecture

- **Full-Stack Next.js App (`frontend/`)**: Next.js 16 (App Router) serving the UI, SSR pages, and serverless API Route Handlers (`/api/*`) in a single Vercel project.
- **Authentication (`Neon Managed Auth / Better Auth`)**: Email/password signup, login, logout, email verification, password reset, signed HTTP-only session cookies, and route protection (`frontend/src/middleware.ts`) backed by `@neondatabase/auth`.
- **Database (`Neon PostgreSQL`)**: Owner-scoped relational storage (`profiles`, `resumes`, `portfolios`, `portfolio_events`) using `@neondatabase/serverless` with `neon_auth.user(id)` UUID foreign keys and versioned SQL migrations.
- **Private File Storage (`AWS S3`)**: Uploaded PDF resumes (up to 4 MB) stored privately under user-specific keys (`resumes/<userId>/<uuid>.pdf`), accessed only via server-side DB ownership checks and short-lived presigned URLs.
- **AI Pipeline (`NVIDIA NIM`)**: Structured resume extraction (`unpdf` + Zod), portfolio specification design, and an AI writing copilot with bounded timeouts and deterministic fallbacks.
- **Legacy Backend (`backend/`)**: Original standalone Express server preserved in the repository for reference; production runs 100% on Vercel Next.js Route Handlers.

---

## Tech Stack

- **Frontend & API**: `Next.js 16` (App Router, Turbopack), `React 19`, `TypeScript`, `Tailwind CSS v4`, `Lucide Icons`, `Motion`
- **Authentication**: `Neon Managed Auth` (`Better Auth` via `@neondatabase/auth`)
- **Database**: `Neon PostgreSQL` (`@neondatabase/serverless`)
- **File Storage**: `AWS S3` (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`)
- **AI & PDF**: `NVIDIA Nemotron` (`nvidia/nemotron-3.5-lightning-30b-a3b` via `openai` SDK), `unpdf`, `zod`
- **Hosting & CI/CD**: `Vercel` (auto-deploys from `main`)

---

## Security & Privacy Model

- **Server-Side Identity**: Every protected API route validates the session via `requireAuthenticatedUser()` and derives `user.id` strictly from Neon Auth—client-supplied user IDs are ignored.
- **Owner Isolation**: All database queries filter by `user_id = $userId` using parameterized SQL, and route parameters are validated as UUIDs (`assertValidUuid`).
- **Private-by-Default Portfolios**: New and migrated portfolios default to `is_published = FALSE`. Public routes (`/p/[slug]` and `/api/portfolios/slug/[slug]`) return `404` unless `is_published = TRUE` and never expose `user_id`, `extracted_text`, or `s3_key`.
- **Owner-Controlled Publishing**: Authenticated owners can explicitly publish/unpublish their own validated portfolios via `PATCH /api/portfolios/[portfolioId]/publish`.

---

## Database Schema & Scripts

- Canonical SQL migration: `frontend/src/lib/server/db/migrations/001_init.sql` (referenced by `schema.sql`).
- **Apply database migrations** (uses `DATABASE_URL_UNPOOLED` if set, falling back to `DATABASE_URL`):
  ```bash
  cd frontend
  npx tsx scripts/migrate-db.ts
  ```
- **Run security & isolation tests**:
  ```bash
  cd frontend
  npx tsx --test scripts/security-isolation.test.ts
  ```
- **Legacy S3 backup & transactional Neon migration** (if migrating legacy `open-user` JSON data):
  ```bash
  cd frontend
  npx tsx scripts/backup-s3.ts
  npx tsx scripts/migrate-s3-to-neon.ts --owner-user-id <neon_auth_user_uuid> --backup-dir <backup_path>
  ```

---

## Local Development

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Configure `frontend/.env.local` (see `frontend/.env.example`):
   ```env
   DATABASE_URL=
   DATABASE_URL_UNPOOLED=
   NEON_AUTH_BASE_URL=
   NEON_AUTH_COOKIE_SECRET=

   AWS_ACCESS_KEY_ID=
   AWS_SECRET_ACCESS_KEY=
   AWS_REGION=us-east-1
   AWS_S3_BUCKET=

   NVIDIA_API_KEY=
   NVIDIA_MODEL=nvidia/nemotron-3.5-lightning-30b-a3b
   NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1

   # Backup AI provider, used when NVIDIA fails. Key from console.groq.com, starts with gsk_
   # (Groq, not xAI Grok).
   GROQ_API_KEY=
   GROQ_MODEL=openai/gpt-oss-120b
   ```

   If both AI providers fail, resume extraction falls back to rule-based parsing and the user corrects the result in the visual editor.

   Optional, for the portfolio contact form:
   ```env
   # Email the portfolio owner when a visitor sends a message (https://resend.com).
   # Without these, messages are still stored and shown under Dashboard > Messages.
   RESEND_API_KEY=
   CONTACT_FROM_EMAIL=
   ```

   **Image uploads** (hero photo, about photo, project covers) reuse the `AWS_*` variables. Images are stored under
   `portfolio-images/<userId>/<uuid>.<ext>` and linked by their public S3 URL, so the bucket must allow public reads of
   that prefix only (resumes under `resumes/` stay private). Turn off "Block public access" for bucket policies and add:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [{
       "Sid": "PublicReadPortfolioImages",
       "Effect": "Allow",
       "Principal": "*",
       "Action": "s3:GetObject",
       "Resource": "arn:aws:s3:::<bucket>/portfolio-images/*"
     }]
   }
   ```
   If the `AWS_*` variables are missing, the editor says uploads are not configured and templates show placeholder art.

   The contact form needs migration `002_contact_messages.sql` (run `npx tsx scripts/migrate-db.ts`).

3. Run migrations (if using a fresh Neon branch) and start the dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

---

## Vercel Deployment

1. Import the repository into **Vercel** and set the **Root Directory** to `frontend`.
2. Connect the **Neon** integration (AWS `us-east-1` / `iad1`, Neon Auth enabled) and add your production domain and `http://localhost:3000` under **Neon Console → Auth → Domains**.
3. Ensure `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` (32+ chars), `AWS_*`, `NVIDIA_*` and `GROQ_*` are set for **Production**, **Preview**, and **Development**.
4. Pushes to `main` automatically build and deploy to production.
