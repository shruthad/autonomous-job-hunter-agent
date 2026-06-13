# Autonomous Job Hunter Agent

AI-powered job search assistant for NLP, LLM, Generative AI, Data Scientist, and Big Data roles.

This repo is currently at **Advanced Career Intelligence Phase 2**.

## Stack

- Next.js + React + TypeScript
- Tailwind CSS
- Prisma ORM
- Supabase Postgres for the application database
- Local auth data model
- OpenAI SDK placeholder for later AI features

## Phase Plan

1. Scaffold app and database
2. Build dashboard and tracker
3. Build JD analyzer
4. Build resume matcher
5. Build cover letter generator
6. Build interview prep
7. Add analytics charts
8. Polish UI and README

## Advanced Career Intelligence Plan

1. Real-time job ingestion, location filtering, remote eligibility
2. Authenticity engine, semantic matching, vector search
3. Company intelligence, high-probability engine, analytics
4. Skill roadmap, advanced AI agents, optimization

## Setup

```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:deploy
npm run db:seed
npm run build
npm start
```

Then open `http://localhost:3000`.

For Supabase, create a free project, copy the pooled and direct Postgres connection strings into `.env`, then run:

```bash
npm run db:generate
npm run db:deploy
npm run db:seed
```

For fast local schema syncing during development, `npm run db:push` is also available.

Use these placeholders in `.env`:

```bash
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-SUPABASE-PROJECT-REF].supabase.co:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-SUPABASE-PROJECT-REF].supabase.co:5432/postgres"
NEXT_PUBLIC_SUPABASE_URL="https://[YOUR-SUPABASE-PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="[YOUR-SUPABASE-ANON-KEY]"
SUPABASE_SERVICE_ROLE_KEY="[YOUR-SUPABASE-SERVICE-ROLE-KEY]"
APP_USER_EMAIL="you@example.com"
APP_USER_NAME="Your Name"
APP_USER_PASSWORD="replace-with-a-local-dev-password"
```

To backfill Phase 2 scores for existing ingested jobs:

```bash
npm run intelligence:phase2:backfill
```

## Environment Variables

```bash
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-SUPABASE-PROJECT-REF].supabase.co:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-SUPABASE-PROJECT-REF].supabase.co:5432/postgres"
NEXT_PUBLIC_SUPABASE_URL="https://[YOUR-SUPABASE-PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="[YOUR-SUPABASE-ANON-KEY]"
SUPABASE_SERVICE_ROLE_KEY="[YOUR-SUPABASE-SERVICE-ROLE-KEY]"
APP_USER_EMAIL="you@example.com"
APP_USER_NAME="Your Name"
APP_USER_PASSWORD="replace-with-a-local-dev-password"
LLM_PROVIDER="anthropic"
ANTHROPIC_API_KEY=""
CLAUDE_MODEL="claude-haiku-4-5-20251001"
OPENAI_API_KEY=""
OPENAI_RESUME_EXTRACTION_MODEL="gpt-4o-mini"
AUTH_SESSION_SECRET="replace-with-a-long-random-string"
INGESTION_ENABLED_SOURCES="RemoteOK,Amazon Careers,Greenhouse Boards,Lever Companies,Ashby Boards,SmartRecruiters Companies,Workday Companies,Atlassian Careers,Top 30 Provider Search"
COMPANY_CAREER_SOURCES="Amazon Careers,Greenhouse Boards,Lever Companies,Ashby Boards,SmartRecruiters Companies,Workday Companies,Atlassian Careers,Top 30 Provider Search"
GREENHOUSE_COMPANIES=""
LEVER_COMPANIES=""
ASHBY_COMPANIES=""
SMARTRECRUITERS_COMPANIES=""
JOB_SEARCH_PROVIDER="serpapi"
SERPAPI_API_KEY=""
SEARCHAPI_API_KEY=""
PROVIDER_SEARCH_COMPANIES=""
PROVIDER_SEARCH_LOCATIONS="Bangalore,India,Remote"
PROVIDER_SEARCH_MAX_COMPANIES="60"
PROVIDER_SEARCH_ORGANIC_FALLBACK_QUERIES_PER_COMPANY="2"
PROVIDER_SEARCH_MAX_JOBS="500"
INGESTION_INTERVAL_HOURS="4"
INGESTION_HTTP_TIMEOUT_MS="12000"
VECTOR_PROVIDER="local-hashing"
EMBEDDING_PROVIDER="local-hashing"
# Optional manual override. When a resume exists, ingestion uses resume-derived tags by default.
COMPANY_CAREER_QUERIES=""
AMAZON_JOB_LOCATIONS="Bangalore,India,Remote"
AMAZON_JOB_RESULT_LIMIT="12"
AMAZON_JOB_MAX_JOBS="80"
ATLASSIAN_JOB_MAX_JOBS="60"
```

When a resume profile exists, job ingestion builds source queries from the latest resume tags first. `COMPANY_CAREER_QUERIES` is only a manual override/fallback.

## Configured App User

The current app is a single-user workspace. Set `APP_USER_EMAIL`, `APP_USER_NAME`, and `APP_USER_PASSWORD`, then run `npm run db:seed` to create or update that user in Supabase.

## MVP Ingestion Policy

The app does not scrape LinkedIn directly. LinkedIn remains disabled as a policy-hold source until a compliant API, partner feed, RSS feed, or approved provider integration is configured.

## Job Intelligence

Run a one-time public job ingestion:

```bash
npm run ingest:jobs
```

Run scheduled ingestion every few hours:

```bash
npm run ingest:scheduler
```

Run only the company-careers agent:

```bash
npm run agent:company-careers
```

Prune low-relevance ingested intelligence rows without touching saved applications:

```bash
npm run intelligence:prune-low-relevance
```

This uses the latest stored resume to score company portal jobs after ingestion. Configure company-only sources with:

```bash
COMPANY_CAREER_SOURCES="Amazon Careers,Greenhouse Boards,Lever Companies,Ashby Boards,SmartRecruiters Companies,Workday Companies,Atlassian Careers,Top 30 Provider Search"
```

Resume extraction uses `ANTHROPIC_API_KEY` when `LLM_PROVIDER="anthropic"` is configured, or `OPENAI_API_KEY` when `LLM_PROVIDER="openai"` is configured. Without either key, the app falls back to a local placeholder extractor so the UI remains usable while you wire the key.

For Google, Microsoft, Meta, Apple, Palo Alto Networks, Cisco, JPMorgan Chase, London Stock Exchange Group, Goldman Sachs, Morgan Stanley, Uber, Oracle, Intuit, Flipkart, and other custom portals, enable provider-backed search by adding either:

```bash
SERPAPI_API_KEY="..."
```

or:

```bash
JOB_SEARCH_PROVIDER="searchapi"
SEARCHAPI_API_KEY="..."
```

Provider-backed jobs are kept only when the apply/source URL points to an official company career domain or the company's official ATS host, such as Visa Workday or JPMorgan Oracle Cloud. Third-party mirrors and general job boards are rejected by default. If Google Jobs returns no official apply link for a company, the provider source runs a small official-domain web-search fallback and only accepts URLs that look like exact job-detail pages.

If every provider request is rate-limited or rejected, ingestion now records the provider source as failed instead of silently reporting success with zero jobs.

When `Eligible only` is enabled, the UI shows jobs that match resume-derived skill tags, pass the +/- 1 year experience buffer when a job lists years of experience, and satisfy Bangalore/India/global-remote eligibility.

Open the intelligence page:

```bash
http://localhost:3000/intelligence
```

## Current Contents

- Prisma schema for `User`, `Resume`, `Job`, `Application`, `CoverLetter`, `InterviewQuestion`, `SkillGap`, and `ActivityLog`.
- Seed setup for the configured app user and enabled job sources. Real jobs and applications are created through ingestion, manual job save, and tracker workflows.
- Database-backed dashboard and application tracker.
- Job Discovery page with manual JD paste, MVP fit scoring, extracted skills, ATS keywords, Apply/Skip recommendation, and tracker save.
- Cover Letter Generator page with application selector, tone/length controls, editable generated output, saved versions, and tracker update.
- Interview Prep page with category-based question generation, sample answers, saved job questions, and mock interview mode.
- Analytics page with charts for status mix, fit score distribution, missing skills, jobs by company/location, and weekly activity.
- Career Intelligence page with public job ingestion, company-career portal ingestion, raw/processed job storage, dedupe tracking, Bangalore/global remote classification, India remote eligibility scoring, job authenticity detection, semantic resume matching, and local vector memory.
- Intelligence job detail pages with save/skip actions.
- Source Health page for ingestion visibility.
- Candidate Profile page for resume-derived matching context.
- Agent Center page for guided workflows.
- Application Tracker now includes a kanban board plus table view.
- UI wireframe in `docs/wireframe.md`.
- Product and usage guide in `docs/product-guide.md`.
- Advanced Phase 1 architecture notes in `docs/career-intelligence-phase-1.md`.
- Advanced Phase 2 architecture notes in `docs/career-intelligence-phase-2.md`.
