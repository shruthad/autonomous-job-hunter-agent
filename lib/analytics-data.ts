import { demoEmail } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";

function weekKey(date: Date) {
  const first = new Date(date);
  first.setDate(first.getDate() - first.getDay());
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(first);
}

function bucketFitScore(score: number | null) {
  if (score === null) {
    return "Unknown";
  }
  if (score < 60) {
    return "0-59";
  }
  if (score < 75) {
    return "60-74";
  }
  if (score < 90) {
    return "75-89";
  }
  return "90-100";
}

function countBy<T>(items: T[], getKey: (item: T) => string | null | undefined) {
  return items.reduce<Record<string, number>>((counts, item) => {
    const key = getKey(item) || "Unknown";
    counts[key] = (counts[key] ?? 0) + 1;
    return counts;
  }, {});
}

function toChartRows(counts: Record<string, number>) {
  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
}

export async function getAnalyticsData() {
  const user = await prisma.user.findUnique({
    where: { email: demoEmail },
    include: {
      applications: {
        include: {
          job: {
            include: {
              skillGaps: true
            }
          }
        }
      },
      jobs: {
        include: {
          skillGaps: true
        }
      }
    }
  });

  if (!user) {
    return null;
  }

  const statusCounts = toChartRows(countBy(user.applications, (application) => application.status));
  const fitScoreDistribution = toChartRows(countBy(user.jobs, (job) => bucketFitScore(job.fitScore)));
  const missingSkillCounts = toChartRows(countBy(user.jobs.flatMap((job) => job.skillGaps), (gap) => gap.skill)).slice(0, 8);
  const companyCounts = toChartRows(countBy(user.jobs, (job) => job.company)).slice(0, 8);
  const locationCounts = toChartRows(countBy(user.jobs, (job) => job.location)).slice(0, 8);
  const weeklyActivity = toChartRows(
    countBy(
      user.applications.filter((application) => application.appliedDate),
      (application) => weekKey(application.appliedDate as Date)
    )
  ).reverse();

  const fitScores = user.jobs.map((job) => job.fitScore).filter((score): score is number => score !== null);
  const averageFitScore = fitScores.length
    ? Math.round(fitScores.reduce((total, score) => total + score, 0) / fitScores.length)
    : 0;

  return {
    metrics: {
      totalApplications: user.applications.length,
      totalJobs: user.jobs.length,
      averageFitScore,
      missingSkillCount: missingSkillCounts.length
    },
    statusCounts,
    fitScoreDistribution,
    missingSkillCounts,
    companyCounts,
    locationCounts,
    weeklyActivity
  };
}
