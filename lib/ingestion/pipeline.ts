import { defaultJobSources } from "@/lib/ingestion/default-sources";
import { getAdapter } from "@/lib/ingestion/sources";
import type { SourceConfig } from "@/lib/ingestion/types";
import { scoreJobAuthenticity } from "@/lib/intelligence/authenticity-engine";
import { assessExperienceEligibility, extractResumeExperienceYears } from "@/lib/intelligence/experience-eligibility";
import { freshnessScore, normalizeJob } from "@/lib/intelligence/job-normalizer";
import { analyzeSemanticJobMatch } from "@/lib/intelligence/semantic-matching";
import { prisma } from "@/lib/prisma";
import { extractResumeRecommendationTags } from "@/lib/resume-extractor";
import { upsertVectorMemory } from "@/lib/vector-memory";

function parseConfig(config: string) {
  try {
    return JSON.parse(config) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function envList(name: string) {
  return (process.env[name] ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function mergeSourceConfig(source: (typeof defaultJobSources)[number]) {
  if (source.type === "LEVER") {
    return { ...source.config, companies: envList("LEVER_COMPANIES").length ? envList("LEVER_COMPANIES") : source.config.companies };
  }
  if (source.type === "GREENHOUSE") {
    return { ...source.config, boards: envList("GREENHOUSE_COMPANIES").length ? envList("GREENHOUSE_COMPANIES") : source.config.boards };
  }
  if (source.type === "ASHBY") {
    return { ...source.config, boards: envList("ASHBY_COMPANIES").length ? envList("ASHBY_COMPANIES") : source.config.boards };
  }
  if (source.type === "SMARTRECRUITERS") {
    return {
      ...source.config,
      companies: envList("SMARTRECRUITERS_COMPANIES").length ? envList("SMARTRECRUITERS_COMPANIES") : source.config.companies
    };
  }
  if (source.type === "JOB_SEARCH_PROVIDER") {
    return {
      ...source.config,
      provider: process.env.JOB_SEARCH_PROVIDER ?? source.config.provider,
      companies: envList("PROVIDER_SEARCH_COMPANIES").length ? envList("PROVIDER_SEARCH_COMPANIES") : source.config.companies,
      queries: envList("COMPANY_CAREER_QUERIES").length ? envList("COMPANY_CAREER_QUERIES") : source.config.queries,
      locations: envList("PROVIDER_SEARCH_LOCATIONS").length ? envList("PROVIDER_SEARCH_LOCATIONS") : source.config.locations,
      maxCompanies: Number(process.env.PROVIDER_SEARCH_MAX_COMPANIES ?? source.config.maxCompanies ?? 60),
      organicFallbackQueriesPerCompany: Number(
        process.env.PROVIDER_SEARCH_ORGANIC_FALLBACK_QUERIES_PER_COMPANY ?? source.config.organicFallbackQueriesPerCompany ?? 2
      ),
      maxJobs: Number(process.env.PROVIDER_SEARCH_MAX_JOBS ?? source.config.maxJobs ?? 500)
    };
  }
  if (source.type === "AMAZON_JOBS") {
    return {
      ...source.config,
      queries: envList("COMPANY_CAREER_QUERIES").length ? envList("COMPANY_CAREER_QUERIES") : source.config.queries,
      locations: envList("AMAZON_JOB_LOCATIONS").length ? envList("AMAZON_JOB_LOCATIONS") : source.config.locations,
      resultLimit: Number(process.env.AMAZON_JOB_RESULT_LIMIT ?? source.config.resultLimit ?? 12),
      maxJobs: Number(process.env.AMAZON_JOB_MAX_JOBS ?? source.config.maxJobs ?? 80)
    };
  }
  if (source.type === "ATLASSIAN_CAREERS") {
    return {
      ...source.config,
      queries: envList("COMPANY_CAREER_QUERIES").length ? envList("COMPANY_CAREER_QUERIES") : source.config.queries,
      maxJobs: Number(process.env.ATLASSIAN_JOB_MAX_JOBS ?? source.config.maxJobs ?? 60)
    };
  }
  return source.config;
}

const highSignalTagOrder = [
  "LLM",
  "RAG",
  "NLP",
  "Generative AI",
  "Java",
  "Spring Boot",
  "REST APIs",
  "React",
  "JavaScript",
  "TypeScript",
  "Microservices",
  "LangChain",
  "LangGraph",
  "LlamaIndex",
  "Embeddings",
  "Vector search",
  "Transformers",
  "Machine learning",
  "Data science",
  "PySpark",
  "Spark",
  "Big data",
  "MLOps",
  "Kubernetes",
  "FastAPI",
  "PostgreSQL",
  "SQL",
  "Python"
];

function unique(items: string[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function usableTargetRole(value: string | null | undefined) {
  const role = value?.replace(/\s+/g, " ").trim();

  if (!role) {
    return null;
  }

  const normalized = role.toLowerCase().replace(/[^a-z0-9]/g, "");
  const genericExtractedRoles = new Set(["aidatascienceengineer", "aidataengineer", "aidatascientist", "aicandidateprofile"]);

  return genericExtractedRoles.has(normalized) ? null : role;
}

export function buildResumeIngestionQueries(resume: { content: string; targetRole: string | null; totalExperienceYears?: number | null } | null) {
  if (!resume) {
    return null;
  }

  const tags = extractResumeRecommendationTags(resume.content);
  const orderedTags = unique([
    ...highSignalTagOrder.filter((tag) => tags.some((resumeTag) => resumeTag.toLowerCase() === tag.toLowerCase())),
    ...tags
  ]).slice(0, 10);
  const roleQuery = usableTargetRole(resume.targetRole);
  const resumeYears = resume.totalExperienceYears ?? extractResumeExperienceYears(resume.content);
  const roundedResumeYears = resumeYears === null ? null : Math.max(0, Math.round(resumeYears));
  const experienceQuery = roundedResumeYears === null ? null : `${Math.max(0, roundedResumeYears - 1)}-${roundedResumeYears + 1} years`;
  const tagQueries = orderedTags.map((tag) => {
    if (tag === "RAG") {
      return "retrieval augmented generation";
    }
    if (tag === "LLM") {
      return "llm engineer";
    }
    if (tag === "NLP") {
      return "nlp engineer";
    }
    if (tag === "PySpark") {
      return "pyspark";
    }
    if (tag === "Vector search") {
      return "semantic search";
    }
    if (tag === "REST APIs") {
      return "rest api";
    }
    return tag.toLowerCase();
  });

  return {
    tags: orderedTags,
    resumeYears: roundedResumeYears,
    experienceBufferYears: 1,
    experienceQuery,
    queries: unique([roleQuery ?? "", ...tagQueries]).filter(Boolean).slice(0, 8)
  };
}

function withResumeSearchConfig(config: Record<string, unknown>, resumeSearch: ReturnType<typeof buildResumeIngestionQueries>) {
  if (!resumeSearch?.queries.length) {
    return config;
  }

  return {
    ...config,
    queries: resumeSearch.queries,
    relevanceTerms: resumeSearch.tags,
    resumeExperienceYears: resumeSearch.resumeYears,
    experienceBufferYears: resumeSearch.experienceBufferYears,
    experienceQuery: resumeSearch.experienceQuery,
    resumeDriven: true
  };
}

export async function ensureDefaultSources() {
  const defaultEnabledSources = defaultJobSources
    .filter((source) => source.enabled)
    .map((source) => source.name)
    .join(",");
  const enabledSourceNames = new Set(
    (process.env.INGESTION_ENABLED_SOURCES ?? defaultEnabledSources)
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean)
  );

  for (const source of defaultJobSources) {
    const config = mergeSourceConfig(source);

    await prisma.jobSource.upsert({
      where: { name: source.name },
      update: {
        baseUrl: source.baseUrl ?? null,
        enabled: enabledSourceNames.has(source.name),
        config: JSON.stringify(config)
      },
      create: {
        name: source.name,
        type: source.type,
        baseUrl: source.baseUrl ?? null,
        enabled: enabledSourceNames.has(source.name),
        config: JSON.stringify(config)
      }
    });
  }
}

export async function runJobIngestion() {
  await ensureDefaultSources();

  const [sources, resume] = await Promise.all([
    prisma.jobSource.findMany({
      where: { enabled: true }
    }),
    prisma.resume.findFirst({
      orderBy: { updatedAt: "desc" }
    })
  ]);
  const results = [];
  const resumeSearch = buildResumeIngestionQueries(resume);

  if (resume) {
    await upsertVectorMemory({
      entityType: "resume",
      entityId: resume.id,
      text: resume.content,
      metadata: { label: resume.label, targetRole: resume.targetRole }
    });
  }

  for (const source of sources) {
    const adapter = getAdapter(source.type);
    const startedAt = new Date();

    if (!adapter) {
      await prisma.ingestionLog.create({
        data: {
          sourceId: source.id,
          sourceName: source.name,
          status: "SKIPPED",
          startedAt,
          finishedAt: new Date(),
          errorMessage: `No adapter for source type ${source.type}`
        }
      });
      continue;
    }

    try {
      const sourceConfig = withResumeSearchConfig(parseConfig(source.config), resumeSearch);
      const rawJobs = await adapter.fetchJobs({
        name: source.name,
        type: source.type,
        baseUrl: source.baseUrl,
        config: sourceConfig
      } satisfies SourceConfig);

      let insertedCount = 0;
      let updatedCount = 0;
      let duplicateCount = 0;

      for (const rawInput of rawJobs) {
        const normalized = normalizeJob(rawInput);
        if (!normalized) {
          continue;
        }

        const existingRaw = await prisma.jobRaw.findUnique({
          where: { contentHash: normalized.contentHash }
        });
        const rawJob = existingRaw
          ? await prisma.jobRaw.update({
              where: { id: existingRaw.id },
              data: {
                lastSeenAt: new Date(),
                fetchedAt: new Date(),
                repostCount: { increment: 1 },
                processingState: "PROCESSED"
              }
            })
          : await prisma.jobRaw.create({
              data: {
                sourceId: source.id,
                externalId: normalized.externalId,
                sourceUrl: normalized.sourceUrl,
                contentHash: normalized.contentHash,
                title: normalized.title,
                company: normalized.company,
                location: normalized.location,
                rawPayload: normalized.rawPayload,
                processingState: "PROCESSED"
              }
            });

        existingRaw ? (updatedCount += 1) : (insertedCount += 1);

        const duplicate = await prisma.jobProcessed.findFirst({
          where: {
            duplicateKey: normalized.duplicateKey,
            rawJobId: { not: rawJob.id }
          }
        });
        if (duplicate) {
          duplicateCount += 1;
        }

        const currentFreshnessScore = freshnessScore(rawJob.lastSeenAt);
        const authenticity = scoreJobAuthenticity({
          job: normalized,
          sourceName: source.name,
          isDuplicate: Boolean(duplicate),
          repostCount: rawJob.repostCount,
          freshnessScore: currentFreshnessScore
        });
        const semanticMatch = analyzeSemanticJobMatch(normalized, resume?.content);
        const experienceEligibility = assessExperienceEligibility(
          resume?.content,
          `${normalized.title}\n${normalized.description}`,
          resume?.totalExperienceYears
        );
        const semanticMatchScore = experienceEligibility.eligible ? semanticMatch.semanticMatchScore : 0;
        const weakAreas = experienceEligibility.eligible
          ? semanticMatch.weakAreas
          : [experienceEligibility.explanation, ...semanticMatch.weakAreas].slice(0, 6);

        const processedJob = await prisma.jobProcessed.upsert({
          where: { rawJobId: rawJob.id },
          update: {
            locationCategory: normalized.locationCategory,
            remoteEligibilityScore: normalized.remoteEligibilityScore,
            indiaEligible: normalized.indiaEligible,
            remoteEligibilityExplanation: normalized.remoteEligibilityExplanation,
            freshnessScore: currentFreshnessScore,
            authenticityScore: authenticity.authenticityScore,
            fakeProbability: authenticity.fakeProbability,
            trustLevel: authenticity.trustLevel,
            authenticityExplanation: authenticity.explanation,
            semanticMatchScore,
            skillMatchPct: semanticMatch.skillMatchPct,
            experienceMatchPct: semanticMatch.experienceMatchPct,
            domainMatchPct: semanticMatch.domainMatchPct,
            missingSkills: JSON.stringify(semanticMatch.missingSkills),
            strongestSections: JSON.stringify(semanticMatch.strongestSections),
            weakAreas: JSON.stringify(weakAreas),
            isDuplicate: Boolean(duplicate),
            duplicateOfId: duplicate?.id ?? null,
            lastSeenAt: rawJob.lastSeenAt,
            processedAt: new Date()
          },
          create: {
            rawJobId: rawJob.id,
            sourceName: source.name,
            title: normalized.title,
            company: normalized.company,
            location: normalized.location,
            url: normalized.sourceUrl,
            salary: normalized.salary,
            description: normalized.description,
            normalizedRole: normalized.title,
            detectedSkills: JSON.stringify(normalized.detectedSkills),
            locationCategory: normalized.locationCategory,
            remoteEligibilityScore: normalized.remoteEligibilityScore,
            indiaEligible: normalized.indiaEligible,
            remoteEligibilityExplanation: normalized.remoteEligibilityExplanation,
            freshnessScore: currentFreshnessScore,
            authenticityScore: authenticity.authenticityScore,
            fakeProbability: authenticity.fakeProbability,
            trustLevel: authenticity.trustLevel,
            authenticityExplanation: authenticity.explanation,
            semanticMatchScore,
            skillMatchPct: semanticMatch.skillMatchPct,
            experienceMatchPct: semanticMatch.experienceMatchPct,
            domainMatchPct: semanticMatch.domainMatchPct,
            missingSkills: JSON.stringify(semanticMatch.missingSkills),
            strongestSections: JSON.stringify(semanticMatch.strongestSections),
            weakAreas: JSON.stringify(weakAreas),
            duplicateKey: normalized.duplicateKey,
            isDuplicate: Boolean(duplicate),
            duplicateOfId: duplicate?.id ?? null,
            firstSeenAt: rawJob.firstSeenAt,
            lastSeenAt: rawJob.lastSeenAt
          }
        });

        await upsertVectorMemory({
          entityType: "job",
          entityId: processedJob.id,
          text: `${normalized.title}\n${normalized.company}\n${normalized.location ?? ""}\n${normalized.description}`,
          metadata: {
            sourceName: source.name,
            company: normalized.company,
            title: normalized.title,
            trustLevel: authenticity.trustLevel,
            semanticMatchScore
          }
        });
      }

      await prisma.jobSource.update({
        where: { id: source.id },
        data: { lastFetchedAt: new Date() }
      });

      const log = await prisma.ingestionLog.create({
        data: {
          sourceId: source.id,
          sourceName: source.name,
          status: "SUCCESS",
          startedAt,
          finishedAt: new Date(),
          fetchedCount: rawJobs.length,
          insertedCount,
          updatedCount,
          duplicateCount,
          metadata: JSON.stringify({
            resumeDriven: Boolean(sourceConfig.resumeDriven),
            queries: sourceConfig.queries ?? [],
            relevanceTerms: sourceConfig.relevanceTerms ?? [],
            resumeExperienceYears: sourceConfig.resumeExperienceYears ?? null,
            experienceQuery: sourceConfig.experienceQuery ?? null
          })
        }
      });
      results.push(log);
    } catch (error) {
      const log = await prisma.ingestionLog.create({
        data: {
          sourceId: source.id,
          sourceName: source.name,
          status: "FAILED",
          startedAt,
          finishedAt: new Date(),
          errorMessage: error instanceof Error ? error.message : "Unknown ingestion error",
          metadata: JSON.stringify({
            resumeDriven: Boolean(resumeSearch),
            queries: resumeSearch?.queries ?? [],
            relevanceTerms: resumeSearch?.tags ?? [],
            resumeExperienceYears: resumeSearch?.resumeYears ?? null,
            experienceQuery: resumeSearch?.experienceQuery ?? null
          })
        }
      });
      results.push(log);
    }
  }

  return results;
}
