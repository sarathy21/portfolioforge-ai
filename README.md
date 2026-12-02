# PortfolioForge AI

PortfolioForge AI is an open-access, AI-powered career portfolio platform that transforms PDF resumes into structured portfolio data and publishes interactive, customizable portfolio websites.

## Architecture

- **Full-Stack Next.js App (`frontend/`)**: Next.js 16 (App Router) serving both the UI and serverless API Route Handlers (`/api/*`), ready for single-project deployment on **Vercel**.
- **Open Workspace (No Authentication)**: Direct access to `/dashboard`, resume uploads, AI generation, visual editor, analytics, and public `/p/[slug]` portfolios without login or signup.
- **Storage (`AWS S3`)**:
  - Raw uploaded PDF resumes stored under `resumes/open-user/<uuid>.pdf`.
  - Structured application data (`profile.json`, `resumes.json`, `portfolios.json`, `events.json`) persisted under `data/` in the same S3 bucket.
- **Legacy Standalone Backend (`backend/`)**: Original Express API preserved for reference/local standalone use; all production routes now live in `frontend/src/app/api/`.

## Tech Stack

- **Frontend & API**: `Next.js 16` (App Router), `React 19`, `TypeScript`, `Tailwind CSS v4`, `Lucide Icons`, `Motion`
- **AI Engine**: `NVIDIA Nemotron` (`nvidia/nemotron-3-ultra-550b-a55b` via `openai` SDK) for resume extraction, portfolio design specification, and AI writing copilot
- **PDF Processing & Validation**: `pdf-parse`, `zod`
- **Storage**: `AWS S3` (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`)
- **Deployment**: `Vercel`

> **Note**: Supabase Authentication and Supabase PostgreSQL have been completely removed from the application in favor of an open workspace backed by AWS S3.

## Key Features & Recent Updates

- **Open Access**: Removed Supabase Auth, login/signup gates, and JWT middleware so users can access all tools directly from `/dashboard`.
- **100% Vercel-Ready**: Ported all Express API endpoints and AI/PDF/S3 services into Next.js App Router Route Handlers (`frontend/src/app/api/*`) with `maxDuration = 60` for AI/upload routes.
- **Server-Proxied S3 Uploads**: Browser uploads PDFs to `/api/resumes/upload`, which stores them in AWS S3 from the server (avoiding browser-to-S3 CORS issues) and recovers cleanly on errors.
- **Visual Editor & AI Copilot**: Live split-screen editor with undo/redo, template switching (`Minimal`, `Modern Developer`, `Professional`), AI rewrite/audit copilot, one-click publishing, and visitor analytics.

## Local Development

1. Navigate to `frontend/` and install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Create `frontend/.env.local` from `frontend/.env.example`:
   ```env
   AWS_ACCESS_KEY_ID=your_access_key
   AWS_SECRET_ACCESS_KEY=your_secret_key
   AWS_REGION=us-east-1
   AWS_S3_BUCKET=your_s3_bucket_name

   NVIDIA_API_KEY=your_nvidia_api_key
   NVIDIA_MODEL=nvidia/nemotron-3-ultra-550b-a55b
   NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` (or the port shown in your terminal).

## Deploying to Vercel

1. Import the repository into **Vercel** and set the **Root Directory** to `frontend`.
2. Add the environment variables from `frontend/.env.example` (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_S3_BUCKET`, `NVIDIA_API_KEY`, `NVIDIA_MODEL`, `NVIDIA_BASE_URL`) in Vercel Project Settings.
3. Deploy — all UI pages, SSR routes, and `/api/*` endpoints run in a single Vercel project.
