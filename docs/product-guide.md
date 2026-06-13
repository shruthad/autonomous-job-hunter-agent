# Autonomous Job Hunter Agent Product Guide

## What This App Is

Autonomous Job Hunter Agent is an AI career intelligence app for people targeting NLP, LLM, Generative AI, Data Scientist, Machine Learning, and Big Data roles.

The app is designed to reduce the noisy, manual work of job hunting. It helps you discover relevant jobs, judge whether a job is worth applying to, compare your resume against job descriptions, prepare tailored application material, track applications, and prepare for interviews.

The advanced career intelligence layer focuses on:

- Bangalore onsite and hybrid AI/data jobs
- India-eligible remote jobs
- Global remote AI/data roles
- Company career portals
- Startup and product-company roles
- Fake or low-trust job detection
- Semantic resume-to-job matching

It is not a LinkedIn scraper. LinkedIn and Naukri direct scraping are intentionally avoided in the MVP because they can create account, policy, and reliability issues.

## Who It Is For

This app is useful for:

- AI/ML engineers applying to GenAI, NLP, LLM, RAG, ML platform, and data roles
- Data scientists looking for high-probability jobs instead of generic job-board noise
- Candidates in Bangalore who want onsite/hybrid opportunities
- India-based candidates looking for realistic global remote jobs
- Job seekers who want one place for resume tailoring, cover letters, interview prep, and application tracking

## What You Can Do With It

### 1. Monitor Your Job Search Dashboard

Page: `/`

The dashboard shows:

- total jobs found
- applied jobs
- shortlisted jobs
- interview pipeline
- average fit score
- upcoming follow-ups
- recent activity

Use this page as the daily control center for your search.

### 2. Discover and Analyze Jobs

Page: `/jobs`

You can paste a job description manually and the app will:

- extract job title, company, location, salary, skills, and ATS keywords
- summarize the job
- calculate a fit score
- recommend Apply, Consider, or Skip
- save the job into the tracker

This is useful for jobs from LinkedIn, Naukri, referrals, email, or company pages that are not part of the automated ingestion pipeline.

### 3. Use Career Intelligence

Page: `/intelligence`

This page is the advanced job-discovery layer. It ingests jobs from public/structured job sources and company career portals.

Current source families:

- RemoteOK
- Amazon Careers
- Greenhouse job boards
- Lever job boards
- Ashby job boards
- SmartRecruiters company postings
- optional SerpApi/SearchAPI-backed source for custom portals

Custom-portal companies currently routed through provider-backed search include Google, Microsoft, Meta, Apple, NVIDIA, Palo Alto Networks, Cisco, JPMorgan Chase, Target, London Stock Exchange Group, Visa, Goldman Sachs, Morgan Stanley, Disney, Uber, Netflix, Adobe, Oracle, Salesforce, Intuit, Walmart Global Tech, and Flipkart.

The app stores raw and normalized jobs, removes duplicates, classifies location, scores remote eligibility, estimates authenticity, and ranks jobs against the latest stored resume.

Useful filters:

- Bangalore only
- Remote outside India
- Hybrid only
- India eligible remote
- Trusted jobs only
- Suspicious jobs
- High semantic fit
- Company portals only

Each job card now has actions to review details, open the source job, save the job into the tracker, or skip it. The detail page shows the full description, trust explanation, remote eligibility explanation, skill match, experience match, domain match, strongest resume evidence, and weak areas.

Job detail pages use:

```bash
/intelligence/[jobId]
```

### 4. Analyze Your Resume Against a JD

Resume-specific matching has been consolidated into the Candidate Profile and job intelligence workflow. Use `/profile` to upload or refresh the resume profile and `/intelligence` to review resume-ranked jobs.

Paste your resume and a job description to get:

- matching skills
- missing skills
- ATS keywords
- tailored resume bullets
- resume/JD match summary

This helps decide whether to apply immediately or improve the resume first.

### 5. Generate Cover Letters

Page: `/cover-letters`

Select a saved application and generate a custom cover letter. You can edit the output and save versions against the application.

This is useful when applying to high-value roles where a targeted note may help.

### 6. Track Applications

Page: `/tracker`

The tracker has both a kanban board and a detailed table. The board helps you move jobs through the pipeline quickly, while the table shows more metadata.

The tracker shows:

- company
- role
- status
- fit score
- applied date
- follow-up date
- notes
- resume version
- cover letter version

Supported statuses:

- Saved
- Applied
- Interviewing
- Offer
- Rejected
- Skipped

### 7. Prepare for Interviews

Page: `/interview`

The app can generate:

- technical questions
- behavioral questions
- ML/NLP/LLM questions
- SQL questions
- sample answers
- mock interview prompts

Use this after moving an application into Interviewing.

### 8. Review Analytics

Page: `/analytics`

The analytics page shows:

- applications by status
- fit score distribution
- top missing skills
- jobs by company/location
- weekly application activity

This helps you understand whether your search is producing enough good-fit opportunities.

### 9. Manage Source Health

Page: `/sources`

This page shows:

- enabled and disabled sources
- source type
- base URL
- last fetched date
- latest ingestion status
- fetched job count
- processed job count

Use this page when ingestion results look wrong or when a provider needs an API key.

### 10. Review Candidate Profile

Page: `/profile`

This page shows:

- active resume
- target role
- detected skills
- ATS keywords
- target roles inferred from applications

The profile is important because semantic matching uses the latest saved resume.

### 11. Use Agent Center

Page: `/agent`

This is a launchpad for common workflows:

- find new jobs
- rank best jobs
- improve resume
- generate cover letter
- prepare interviews
- track pipeline
- review analytics

## How Job Ingestion Works

The ingestion pipeline has four stages:

1. Source adapters fetch jobs from public or structured endpoints.
2. Raw jobs are stored in `JobRaw`.
3. Normalized jobs are stored in `JobProcessed`.
4. Intelligence engines enrich the job with scores and explanations.

The pipeline computes:

- duplicate/repost detection
- freshness score
- Bangalore/global remote location classification
- India remote eligibility score
- authenticity score and fake probability
- semantic match score against the latest resume
- skill, experience, and domain match percentages
- missing skills, strongest evidence, and weak areas

Run one ingestion cycle:

```bash
npm run ingest:jobs
```

Run only company career sources:

```bash
npm run agent:company-careers
```

Run the scheduler:

```bash
npm run ingest:scheduler
```

## LinkedIn and Naukri Policy

The app does not directly scrape LinkedIn.

LinkedIn should be handled through:

- manual JD paste
- CSV import
- approved provider API
- official/partner integration

Naukri is also not scraped directly in the MVP.

Recommended Naukri paths:

- candidate-controlled CSV export/import
- saved-search email parsing
- approved provider integration
- manual JD paste

This keeps the app safer and more reliable.

## Tech Stack

Frontend:

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Recharts for analytics charts
- Lucide React icons

Backend:

- Next.js API routes
- Prisma ORM
- Supabase Postgres for the production database
- Background ingestion scripts with `tsx`

Data layer:

- Supabase Postgres database configured by `DATABASE_URL` and `DIRECT_URL`
- Prisma schema in `prisma/schema.prisma`
- Migrations in `prisma/migrations`
- Seed data in `prisma/seed.ts`

AI/intelligence layer:

- rule-based JD analysis
- rule-based ATS keyword extraction
- local deterministic embeddings for MVP semantic matching
- local-hashing vector memory persisted in Postgres
- OpenAI SDK is installed and ready for stronger AI generation/scoring

Job ingestion:

- RemoteOK adapter
- Amazon Careers adapter
- Greenhouse adapter
- Lever adapter
- Ashby adapter
- SmartRecruiters adapter
- optional provider-backed search adapter for custom portals

## Main Data Models

Core app models:

- `User`
- `Resume`
- `Job`
- `Application`
- `CoverLetter`
- `InterviewQuestion`
- `SkillGap`
- `ActivityLog`

Career intelligence models:

- `JobSource`
- `JobRaw`
- `JobProcessed`
- `IngestionLog`
- `VectorMemory`

## Important Services

Ingestion:

- `lib/ingestion/pipeline.ts`
- `lib/ingestion/default-sources.ts`
- `lib/ingestion/company-registry.ts`
- `lib/ingestion/sources/*`

Job intelligence:

- `lib/intelligence/job-normalizer.ts`
- `lib/intelligence/location-intelligence.ts`
- `lib/intelligence/remote-eligibility.ts`
- `lib/intelligence/authenticity-engine.ts`
- `lib/intelligence/semantic-matching.ts`
- `lib/intelligence/local-embeddings.ts`

Resume/application tools:

- `lib/jd-analyzer.ts`
- `lib/intelligence/resume-tag-ranking.ts`
- `lib/cover-letter-generator.ts`
- `lib/interview-prep-generator.ts`

## How To Run Locally

Install and set up:

```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run build
npm start
```

Open:

```bash
http://localhost:3000
```

Useful commands:

```bash
npm run lint
npm run build
npm run ingest:jobs
npm run agent:company-careers
npm run intelligence:phase2:backfill
npm run intelligence:prune-low-relevance
```

## Environment Variables

Required:

```bash
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-SUPABASE-PROJECT-REF].supabase.co:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-SUPABASE-PROJECT-REF].supabase.co:5432/postgres"
AUTH_SESSION_SECRET="replace-with-a-long-random-string"
```

Optional AI:

```bash
LLM_PROVIDER="anthropic"
ANTHROPIC_API_KEY=""
CLAUDE_MODEL="claude-haiku-4-5-20251001"
OPENAI_API_KEY=""
OPENAI_RESUME_EXTRACTION_MODEL="gpt-4o-mini"
```

Optional provider-backed custom company search:

```bash
JOB_SEARCH_PROVIDER="serpapi"
SERPAPI_API_KEY=""
SEARCHAPI_API_KEY=""
```

Job ingestion:

```bash
INGESTION_ENABLED_SOURCES="RemoteOK,Amazon Careers,Greenhouse Boards,Lever Companies,Ashby Boards,SmartRecruiters Companies,Workday Companies,Atlassian Careers,Top 30 Provider Search"
COMPANY_CAREER_SOURCES="Amazon Careers,Greenhouse Boards,Lever Companies,Ashby Boards,SmartRecruiters Companies,Workday Companies,Atlassian Careers,Top 30 Provider Search"
COMPANY_CAREER_QUERIES="machine learning,data scientist,generative ai,llm,nlp,spark"
AMAZON_JOB_LOCATIONS="Bangalore,India,Remote"
PROVIDER_SEARCH_LOCATIONS="Bangalore,India,Remote"
```

## Current Limitations

- Auth is modeled locally but not a full production auth system yet.
- Supabase Postgres is the production database target.
- Local embeddings are useful for MVP, but OpenAI/Gemini embeddings or ChromaDB would improve semantic matching.
- Some company portals need provider-backed search or dedicated adapters.
- The app does not yet apply to jobs automatically.
- The app does not yet parse resumes from PDF/DOCX uploads.
- The UI currently emphasizes functionality more than onboarding.

## Recommended Enhancements

### Make It More User-Friendly

- Add onboarding to upload resume, target roles, preferred locations, salary range, and work authorization.
- Add a guided setup checklist.
- Add saved filters like “Bangalore LLM jobs” or “India-eligible global remote.”
- Add bulk actions for shortlist, skip, or mark as applied.
- Add notification reminders for follow-ups.

### Make It More Useful

- Add OpenAI/Gemini-powered JD summarization and resume tailoring.
- Add real embedding models instead of local hashing embeddings.
- Add ChromaDB or PostgreSQL vector search.
- Add callback/interview probability scoring.
- Add company intelligence: funding, layoffs, hiring velocity, AI maturity, engineering growth.
- Add salary intelligence and compensation ranges.
- Add skill roadmap recommendations with expected fit-score impact.
- Add Naukri CSV/email ingestion.
- Add Gmail/Outlook follow-up detection.
- Add calendar integration for interviews.

### Make It Production-Ready

- Add managed auth and multi-user workspace support on top of Supabase.
- Add robust auth with sessions and password reset.
- Add background queue processing with BullMQ, Cloud Tasks, or Celery.
- Add ingestion rate limits per source.
- Add source-specific retry policies.
- Add observability for ingestion jobs.
- Add admin controls for enabled sources.
- Add tests for scoring engines and ingestion adapters.
- Add deployment config for Vercel/Fly.io/Render/Railway.

## Suggested Daily Workflow

1. Run company and remote ingestion.
2. Open `/intelligence`.
3. Filter by `High semantic fit`, `Trusted jobs only`, or `India eligible remote`.
4. Save promising jobs into the tracker.
5. Run resume analysis for the top jobs.
6. Generate tailored cover letters only for high-value roles.
7. Apply and update tracker status.
8. Use interview prep when a job moves to Interviewing.
9. Review analytics weekly to adjust target skills and companies.

## Product Vision

The long-term vision is an AI Career Intelligence Agent that behaves like a personal job-search analyst:

- finds jobs continuously
- removes spam and fake jobs
- identifies realistic remote eligibility
- ranks jobs by callback probability
- explains how to improve your resume
- prepares tailored application material
- tracks the entire pipeline
- recommends skill-building actions that improve future match scores

The current MVP already has the core foundation. The next major step is to make the intelligence more personalized, more explainable, and easier to act on from the UI.
