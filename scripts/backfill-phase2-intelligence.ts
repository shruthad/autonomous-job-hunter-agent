import { scoreJobAuthenticity } from "@/lib/intelligence/authenticity-engine";
import type { NormalizedJob } from "@/lib/intelligence/job-normalizer";
import { analyzeSemanticJobMatch } from "@/lib/intelligence/semantic-matching";
import { prisma } from "@/lib/prisma";
import { upsertVectorMemory } from "@/lib/vector-memory";

function parseList(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

async function main() {
  const [jobs, resume] = await Promise.all([
    prisma.jobProcessed.findMany({
      include: { rawJob: true }
    }),
    prisma.resume.findFirst({
      orderBy: { updatedAt: "desc" }
    })
  ]);

  if (resume) {
    await upsertVectorMemory({
      entityType: "resume",
      entityId: resume.id,
      text: resume.content,
      metadata: { label: resume.label, targetRole: resume.targetRole }
    });
  }

  let updated = 0;

  for (const job of jobs) {
    const normalizedJob: NormalizedJob = {
      externalId: job.rawJob.externalId ?? undefined,
      sourceUrl: job.url ?? undefined,
      contentHash: job.rawJob.contentHash,
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      description: job.description,
      detectedSkills: parseList(job.detectedSkills),
      locationCategory: job.locationCategory,
      remoteEligibilityScore: job.remoteEligibilityScore,
      indiaEligible: job.indiaEligible,
      remoteEligibilityExplanation: job.remoteEligibilityExplanation,
      duplicateKey: job.duplicateKey,
      rawPayload: job.rawJob.rawPayload
    };

    const authenticity = scoreJobAuthenticity({
      job: normalizedJob,
      sourceName: job.sourceName,
      isDuplicate: job.isDuplicate,
      repostCount: job.rawJob.repostCount,
      freshnessScore: job.freshnessScore
    });
    const semanticMatch = analyzeSemanticJobMatch(normalizedJob, resume?.content);

    await prisma.jobProcessed.update({
      where: { id: job.id },
      data: {
        authenticityScore: authenticity.authenticityScore,
        fakeProbability: authenticity.fakeProbability,
        trustLevel: authenticity.trustLevel,
        authenticityExplanation: authenticity.explanation,
        semanticMatchScore: semanticMatch.semanticMatchScore,
        skillMatchPct: semanticMatch.skillMatchPct,
        experienceMatchPct: semanticMatch.experienceMatchPct,
        domainMatchPct: semanticMatch.domainMatchPct,
        missingSkills: JSON.stringify(semanticMatch.missingSkills),
        strongestSections: JSON.stringify(semanticMatch.strongestSections),
        weakAreas: JSON.stringify(semanticMatch.weakAreas)
      }
    });

    await upsertVectorMemory({
      entityType: "job",
      entityId: job.id,
      text: `${job.title}\n${job.company}\n${job.location ?? ""}\n${job.description}`,
      metadata: {
        sourceName: job.sourceName,
        company: job.company,
        title: job.title,
        trustLevel: authenticity.trustLevel,
        semanticMatchScore: semanticMatch.semanticMatchScore
      }
    });

    updated += 1;
  }

  console.table([{ processedJobs: jobs.length, updated }]);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
