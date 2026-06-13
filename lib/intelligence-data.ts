import { prisma } from "@/lib/prisma";
import { demoEmail } from "@/lib/demo-user";
import { topCompanyCareerRegistry } from "@/lib/ingestion/company-registry";
import { isOfficialCareerUrl } from "@/lib/ingestion/official-career-links";
import { extractResumeExperienceYears } from "@/lib/intelligence/experience-eligibility";
import { scoreJobsByResumeTags } from "@/lib/intelligence/resume-tag-ranking";

export const companyPortalSources = [
  "Amazon Careers",
  "Atlassian Careers",
  "Greenhouse Boards",
  "Lever Companies",
  "Ashby Boards",
  "SmartRecruiters Companies",
  "Workday Companies",
  "Top 30 Provider Search"
];

function isLocationEligible(job: { locationCategory: string; indiaEligible: boolean }) {
  return (
    job.locationCategory === "Bangalore Onsite" ||
    job.locationCategory === "Bangalore Hybrid" ||
    (job.locationCategory === "India Remote" && job.indiaEligible) ||
    (job.locationCategory === "Global Remote" && job.indiaEligible)
  );
}

function isExperienceStretch(job: { weakAreas: string }) {
  return job.weakAreas.toLowerCase().includes("filtered by experience");
}

function isCandidateEligible(job: { semanticMatchScore: number; weakAreas: string; locationCategory: string; indiaEligible: boolean }) {
  return job.semanticMatchScore > 0 && !isExperienceStretch(job) && isLocationEligible(job);
}

function hasAllowedSourceUrl(job: { sourceName: string; url: string | null; company: string }) {
  if (job.sourceName !== "Top 30 Provider Search") {
    return true;
  }

  return isOfficialCareerUrl(job.url, job.company);
}

function normalizeCompanyName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function companyMatchesRegistry(jobCompany: string, registryCompany: string) {
  const job = normalizeCompanyName(jobCompany);
  const registry = normalizeCompanyName(registryCompany);
  const primaryToken = normalizeCompanyName(registryCompany.split(/\s+/)[0] ?? registryCompany);

  if (!job || !registry) {
    return false;
  }

  return job === registry || job.includes(registry) || registry.includes(job) || (primaryToken.length > 3 && job.includes(primaryToken));
}

function isCompanyPortalJob(job: { sourceName?: string }) {
  return Boolean(job.sourceName && companyPortalSources.includes(job.sourceName));
}

function buildCompanyCoverage<T extends { company: string; sourceName?: string; url?: string | null }>(jobs: T[]) {
  return topCompanyCareerRegistry.map((company) => {
    const matchingJobs = jobs.filter((job) => isCompanyPortalJob(job) && companyMatchesRegistry(job.company, company.company));
    const officialJobs = matchingJobs.filter((job) => job.sourceName !== "Top 30 Provider Search" || isOfficialCareerUrl(job.url, job.company));

    return {
      ...company,
      processedCount: matchingJobs.length,
      officialJobCount: officialJobs.length,
      needsProviderKey: company.platform === "PROVIDER_SEARCH" || company.platform === "CUSTOM_TODO",
      hasJobs: officialJobs.length > 0
    };
  });
}

export async function getCareerIntelligenceData() {
  const [rawJobs, sources, logs, user] = await Promise.all([
    prisma.jobProcessed.findMany({
      where: { isDuplicate: false },
      orderBy: [{ lastSeenAt: "desc" }, { authenticityScore: "desc" }],
      take: 5000
    }),
    prisma.jobSource.findMany({
      orderBy: { name: "asc" }
    }),
    prisma.ingestionLog.findMany({
      orderBy: { startedAt: "desc" },
      take: 8
    }),
    prisma.user.findUnique({
      where: { email: demoEmail },
      include: {
        resumes: {
          orderBy: { updatedAt: "desc" },
          take: 1
        }
      }
    })
  ]);
  const activeResume = user?.resumes[0] ?? null;
  const jobs = scoreJobsByResumeTags(rawJobs.filter(hasAllowedSourceUrl), activeResume?.content, activeResume?.totalExperienceYears)
    .sort(
      (left, right) =>
        right.semanticMatchScore - left.semanticMatchScore ||
        right.authenticityScore - left.authenticityScore ||
        right.lastSeenAt.getTime() - left.lastSeenAt.getTime()
    );
  const eligibleJobs = activeResume ? jobs.filter(isCandidateEligible) : jobs;
  const resumeYears = activeResume?.totalExperienceYears ?? extractResumeExperienceYears(activeResume?.content);
  const experienceRange =
    resumeYears === null ? "Auto-detecting" : `${Math.max(0, Math.round(resumeYears) - 1)}-${Math.round(resumeYears) + 1} years`;

  const bangaloreCount = eligibleJobs.filter((job) => job.locationCategory === "Bangalore Onsite" || job.locationCategory === "Bangalore Hybrid").length;
  const globalRemoteCount = eligibleJobs.filter((job) => job.locationCategory === "Global Remote").length;
  const indiaEligibleCount = eligibleJobs.filter((job) => job.indiaEligible).length;
  const trustedCount = eligibleJobs.filter((job) => job.trustLevel === "Highly Trusted" || job.trustLevel === "Likely Real").length;
  const highMatchCount = eligibleJobs.filter((job) => job.semanticMatchScore >= 70).length;
  const suspiciousCount = eligibleJobs.filter((job) => job.trustLevel === "Suspicious" || job.trustLevel === "Likely Fake").length;
  const companyPortalCount = eligibleJobs.filter((job) => companyPortalSources.includes(job.sourceName)).length;

  return {
    jobs,
    sources,
    logs,
    companyCoverage: buildCompanyCoverage(jobs),
    metrics: {
      totalProcessed: jobs.length,
      eligibleCount: eligibleJobs.length,
      bangaloreCount,
      globalRemoteCount,
      indiaEligibleCount,
      trustedCount,
      highMatchCount,
      suspiciousCount,
      companyPortalCount
    },
    eligibility: {
      eligibleOnlyDefault: true,
      resumeYears,
      experienceRange,
      indiaEligibleCount,
      globalRemoteCount,
      bangaloreCount
    }
  };
}

export async function getIntelligenceJobDetail(id: string) {
  const [job, user] = await Promise.all([
    prisma.jobProcessed.findUnique({
      where: { id },
      include: {
        rawJob: {
          include: {
            source: true
          }
        }
      }
    }),
    prisma.user.findUnique({
      where: { email: demoEmail },
      include: {
        resumes: {
          orderBy: { updatedAt: "desc" },
          take: 1
        }
      }
    })
  ]);

  if (!job) {
    return null;
  }

  if (!hasAllowedSourceUrl(job)) {
    return null;
  }

  return scoreJobsByResumeTags([job], user?.resumes[0]?.content, user?.resumes[0]?.totalExperienceYears)[0] ?? job;
}

export async function getSourceHealthData() {
  const [sources, logs, counts, coverageJobs] = await Promise.all([
    prisma.jobSource.findMany({ orderBy: { name: "asc" } }),
    prisma.ingestionLog.findMany({ orderBy: { startedAt: "desc" }, take: 30 }),
    prisma.jobProcessed.groupBy({ by: ["sourceName"], _count: { sourceName: true } }),
    prisma.jobProcessed.findMany({
      where: { isDuplicate: false },
      select: {
        company: true,
        sourceName: true,
        url: true
      },
      take: 5000
    })
  ]);

  const countBySource = new Map(counts.map((item) => [item.sourceName, item._count.sourceName]));
  const latestLogBySource = new Map<string, (typeof logs)[number]>();

  for (const log of logs) {
    if (!latestLogBySource.has(log.sourceName)) {
      latestLogBySource.set(log.sourceName, log);
    }
  }

  return {
    sources: sources.map((source) => ({
      ...source,
      processedCount: countBySource.get(source.name) ?? 0,
      latestLog: latestLogBySource.get(source.name) ?? null
    })),
    companyCoverage: buildCompanyCoverage(coverageJobs),
    logs
  };
}
