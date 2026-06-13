# Career Intelligence Phase 2

## Scope

Phase 2 adds:

- Job authenticity and ghost-job risk scoring
- Trust categories: Highly Trusted, Likely Real, Suspicious, Likely Fake
- Semantic resume-to-job matching
- Skill, experience, and domain match percentages
- Missing skills, strongest evidence, and weak-area extraction
- Local vector memory for resumes and ingested jobs
- Intelligence UI filters for trusted, suspicious, and high-match jobs
- Company-careers agent for Amazon, Atlassian, Greenhouse, Lever, Ashby, and SmartRecruiters portals
- Curated top-40 company registry across big tech, AI startups, data platforms, remote-first startups, and India product companies

## New Schema

Additive fields on `JobProcessed`:

- `authenticityScore`
- `fakeProbability`
- `trustLevel`
- `authenticityExplanation`
- `semanticMatchScore`
- `skillMatchPct`
- `experienceMatchPct`
- `domainMatchPct`
- `missingSkills`
- `strongestSections`
- `weakAreas`

New table:

- `VectorMemory`: stores normalized local embeddings for resumes and jobs.

## Architecture

- `lib/intelligence/authenticity-engine.ts`: scores structured-source trust, vague descriptions, reposts, duplicates, stale jobs, spam signals, and unrealistic requirement language.
- `lib/intelligence/local-embeddings.ts`: deterministic hashing-based embeddings for MVP semantic search.
- `lib/intelligence/semantic-matching.ts`: compares the latest resume against each ingested job using skill, domain, experience, and vector similarity signals.
- `lib/vector-memory.ts`: upserts and searches local vector records.
- `lib/ingestion/pipeline.ts`: enriches each processed job with authenticity, semantic matching, and vector memory during ingestion.
- `lib/ingestion/sources/amazon.ts`: uses Amazon's public JSON job search endpoint with AI/data queries and Bangalore/India/remote locations.
- `lib/ingestion/sources/ashby.ts`: uses Ashby's public posting API for configured AI/startup boards.
- `lib/ingestion/sources/smartrecruiters.ts`: uses SmartRecruiters public company postings APIs where available.
- `lib/ingestion/sources/job-search-provider.ts`: optional SerpApi/SearchAPI-backed source for top companies with custom career portals.
- `lib/ingestion/company-registry.ts`: stores the top-40 company registry and routes companies to platform adapters.
- `lib/ingestion/sources/atlassian.ts`: uses Atlassian's public careers page as a conservative best-effort source. Their jobs are rendered client-side, so this adapter logs zero jobs cleanly when stable job links are not present in the HTML.
- `scripts/run-company-careers-agent.ts`: runs only company-career sources and scores results against the latest stored resume.

## Migration

For an existing Supabase/Postgres database:

```bash
npm run db:generate
npm run db:phase2:intelligence
```

Then re-run ingestion to backfill scores:

```bash
npm run ingest:jobs
```

For already-processed jobs that are not returned by the latest source fetch, run:

```bash
npm run intelligence:phase2:backfill
```

Run the company-careers agent:

```bash
npm run agent:company-careers
```

## Environment

```bash
VECTOR_PROVIDER="local-hashing"
EMBEDDING_PROVIDER="local-hashing"
COMPANY_CAREER_SOURCES="Amazon Careers,Greenhouse Boards,Lever Companies,Ashby Boards,SmartRecruiters Companies,Workday Companies,Atlassian Careers,Top 30 Provider Search"
# Optional manual override. When a resume exists, ingestion uses resume-derived tags by default.
COMPANY_CAREER_QUERIES=""
AMAZON_JOB_LOCATIONS="Bangalore,India,Remote"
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
```

Ingestion now derives source queries from the latest saved resume tags when a resume profile exists. `COMPANY_CAREER_QUERIES` remains available as a manual override/fallback.

The provider-backed source covers companies with custom career portals such as Google, Microsoft, Meta, Apple, Palo Alto Networks, Cisco, JPMorgan Chase, London Stock Exchange Group, Goldman Sachs, Morgan Stanley, Uber, Netflix, Oracle, Intuit, and Flipkart without direct browser scraping. Provider results are kept only when the apply/source URL points to an official company career domain or the company's official ATS host, such as Visa Workday or JPMorgan Oracle Cloud. Third-party mirrors and general job boards are rejected by default.

Provider search now uses two stages:

- Google Jobs official apply links first.
- Official-domain web-search fallback only for companies with zero official Google Jobs results. Fallback results are accepted only if they are official URLs and look like exact job-detail pages, not generic career landing pages.

If every provider request fails because of quota, rate limiting, or an invalid key, ingestion records the provider source as failed instead of silently succeeding with zero jobs.

`Eligible only` is the default recommendation mode. It keeps jobs only when they match resume-derived skill tags, pass the +/- 1 year experience buffer when explicit job experience requirements are present, and satisfy Bangalore/India/global-remote eligibility.

## Naukri Approach

Naukri is intentionally not scraped directly in the MVP. It should use a separate ingestion path:

- candidate-controlled CSV/import export
- saved-search email parsing
- official/partner job-data provider
- manual JD paste

This avoids brittle bot behavior, account risk, and terms-of-service problems while still letting Naukri jobs enter the same resume-matching pipeline.

The current implementation uses local deterministic embeddings so the app works without paid API calls. The vector-memory layer is isolated for a later ChromaDB, OpenAI embedding, Gemini embedding, or Weaviate adapter.

## Backward Compatibility

The original `Job`, `Application`, `Resume`, tracker, dashboard, cover letter, profile, and interview prep flows are unchanged. Phase 2 only extends processed ingestion records and adds a standalone vector table.
