import { analyzeSemanticJobMatch } from "@/lib/intelligence/semantic-matching";
import { assessExperienceEligibility } from "@/lib/intelligence/experience-eligibility";

type RankableJob = {
  id: string;
  title: string;
  company: string;
  location: string | null;
  salary: string | null;
  url: string | null;
  description: string;
  detectedSkills: string;
  locationCategory: string;
  remoteEligibilityScore: number;
  indiaEligible: boolean;
  remoteEligibilityExplanation: string;
  duplicateKey: string;
  authenticityScore: number;
  semanticMatchScore: number;
  skillMatchPct: number;
  experienceMatchPct: number;
  domainMatchPct: number;
  missingSkills: string;
  strongestSections: string;
  weakAreas: string;
  lastSeenAt: Date;
};

function parseList(value: string | null | undefined) {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function scoreJobsByResumeTags<T extends RankableJob>(
  jobs: T[],
  resumeContent: string | null | undefined,
  totalExperienceYears?: number | null
) {
  if (!resumeContent?.trim()) {
    return jobs.map((job) => ({
      ...job,
      semanticMatchScore: 0,
      skillMatchPct: 0,
      experienceMatchPct: 0,
      domainMatchPct: 0,
      missingSkills: "[]",
      strongestSections: "[]",
      weakAreas: JSON.stringify(["Upload a resume to generate tag-based recommendations"])
    }));
  }

  return jobs.map((job) => {
    const experienceEligibility = assessExperienceEligibility(resumeContent, `${job.title}\n${job.description}`, totalExperienceYears);
    const match = analyzeSemanticJobMatch(
      {
        title: job.title,
        company: job.company,
        location: job.location,
        salary: job.salary,
        description: job.description,
        detectedSkills: parseList(job.detectedSkills),
        externalId: undefined,
        sourceUrl: job.url ?? undefined,
        contentHash: job.id,
        locationCategory: job.locationCategory,
        remoteEligibilityScore: job.remoteEligibilityScore,
        indiaEligible: job.indiaEligible,
        remoteEligibilityExplanation: job.remoteEligibilityExplanation,
        duplicateKey: job.duplicateKey,
        rawPayload: "{}"
      },
      resumeContent
    );
    const semanticMatchScore = experienceEligibility.eligible ? match.semanticMatchScore : 0;
    const weakAreas = experienceEligibility.eligible ? match.weakAreas : [experienceEligibility.explanation, ...match.weakAreas].slice(0, 6);

    return {
      ...job,
      semanticMatchScore,
      skillMatchPct: match.skillMatchPct,
      experienceMatchPct: match.experienceMatchPct,
      domainMatchPct: match.domainMatchPct,
      missingSkills: JSON.stringify(match.missingSkills),
      strongestSections: JSON.stringify(match.strongestSections),
      weakAreas: JSON.stringify(weakAreas)
    };
  });
}

export function rankJobsByResumeTags<T extends RankableJob>(
  jobs: T[],
  resumeContent: string | null | undefined,
  limit = jobs.length,
  totalExperienceYears?: number | null
) {
  return scoreJobsByResumeTags(jobs, resumeContent, totalExperienceYears)
    .filter((job) => job.semanticMatchScore > 0)
    .sort(
      (left, right) =>
        right.semanticMatchScore - left.semanticMatchScore ||
        right.authenticityScore - left.authenticityScore ||
        right.lastSeenAt.getTime() - left.lastSeenAt.getTime()
    )
    .slice(0, limit);
}
