# Career Intelligence Phase 1

## Scope

Phase 1 extends the existing Autonomous Job Hunter Agent with:

- Real-time job aggregation pipeline
- Public-source ingestion adapters
- Raw and processed job storage
- Deduplication and repost tracking
- Location intelligence for Bangalore and remote jobs
- Remote eligibility scoring for India-based candidates
- Manual ingestion trigger and scheduler scripts
- Job Intelligence UI

## New Tables

- `JobSource`: source registry and adapter configuration.
- `JobRaw`: raw fetched payloads, hashes, source IDs, first/last seen timestamps, repost counts.
- `JobProcessed`: normalized job rows with location category, remote eligibility, duplicate markers, freshness score.
- `IngestionLog`: per-source ingestion status, counts, errors, and timestamps.

## Source Strategy

Direct LinkedIn scraping remains disabled. The source registry includes LinkedIn as a policy-hold placeholder.

Implemented adapters:

- RemoteOK public API
- Greenhouse public board API, configurable by board slug
- Lever public postings API, configurable by company slug

Registered placeholders:

- LinkedIn Jobs
- Wellfound
- YC Jobs
- Himalayas
- Instahyre
- Cutshort

## Worker Commands

Run one ingestion cycle:

```bash
npm run ingest:jobs
```

Run a long-lived scheduler:

```bash
npm run ingest:scheduler
```

Default interval is every 4 hours. Set `INGESTION_INTERVAL_HOURS` to change it.

## Migration

For existing Supabase/Postgres databases:

```bash
npm run db:generate
npm run db:phase1:intelligence
npm run db:seed
```

For a fresh Supabase/Postgres database:

```bash
npm run db:push
npm run db:seed
```

## Environment

```bash
INGESTION_ENABLED_SOURCES="RemoteOK"
GREENHOUSE_COMPANIES=""
LEVER_COMPANIES=""
INGESTION_INTERVAL_HOURS="4"
INGESTION_HTTP_TIMEOUT_MS="12000"
```

To enable Greenhouse, set:

```bash
INGESTION_ENABLED_SOURCES="RemoteOK,Greenhouse Boards"
GREENHOUSE_COMPANIES="openai,anthropic"
```

To enable Lever, set:

```bash
INGESTION_ENABLED_SOURCES="RemoteOK,Lever Companies"
LEVER_COMPANIES="scaleai,cohere"
```

## UI

Open:

```bash
http://localhost:3000/intelligence
```

Available filters:

- Bangalore only
- Remote outside India
- Hybrid only
- India eligible remote

## Backward Compatibility

Existing `Job`, `Application`, `Resume`, `CoverLetter`, `InterviewQuestion`, `SkillGap`, and dashboard flows are unchanged.
