import { prisma } from "@/lib/prisma";

function envList(name: string, fallback: string[]) {
  const value = process.env[name];
  if (!value) {
    return fallback;
  }

  const items = value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length ? items : fallback;
}

async function main() {
  const threshold = Number(process.env.INTELLIGENCE_PRUNE_MATCH_THRESHOLD ?? 35);
  const sources = envList("INTELLIGENCE_PRUNE_SOURCES", [
    "Greenhouse Boards",
    "Lever Companies",
    "Ashby Boards",
    "SmartRecruiters Companies",
    "Amazon Careers"
  ]);

  const lowRelevanceJobs = await prisma.jobProcessed.findMany({
    where: {
      sourceName: { in: sources },
      semanticMatchScore: { lt: threshold },
      detectedSkills: "[]"
    },
    select: {
      rawJobId: true,
      sourceName: true
    }
  });

  const rawJobIds = lowRelevanceJobs.map((job) => job.rawJobId);

  if (rawJobIds.length) {
    await prisma.jobRaw.deleteMany({
      where: { id: { in: rawJobIds } }
    });
  }

  console.table([
    {
      threshold,
      sources: sources.join(", "),
      pruned: rawJobIds.length
    }
  ]);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
