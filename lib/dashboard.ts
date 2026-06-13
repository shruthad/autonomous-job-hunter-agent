import { prisma } from "@/lib/prisma";
import { demoEmail } from "@/lib/demo-user";
import { isOfficialCareerUrl } from "@/lib/ingestion/official-career-links";
import { rankJobsByResumeTags } from "@/lib/intelligence/resume-tag-ranking";

function isLocationEligible(job: { locationCategory: string; indiaEligible: boolean }) {
  return (
    job.locationCategory === "Bangalore Onsite" ||
    job.locationCategory === "Bangalore Hybrid" ||
    (job.locationCategory === "India Remote" && job.indiaEligible) ||
    (job.locationCategory === "Global Remote" && job.indiaEligible)
  );
}

export async function getDashboardData() {
  const user = await prisma.user.findUnique({
    where: { email: demoEmail },
    include: {
      jobs: {
        orderBy: [{ fitScore: "desc" }, { createdAt: "desc" }],
        include: {
          skillGaps: true,
          application: true
        }
      },
      applications: {
        orderBy: [{ followUpDate: "asc" }, { updatedAt: "desc" }],
        include: {
          job: true,
          resume: true,
          coverLetters: {
            orderBy: { createdAt: "desc" },
            take: 1
          }
        }
      },
      resumes: {
        orderBy: { updatedAt: "desc" },
        take: 1
      },
      activityLogs: {
        orderBy: { createdAt: "desc" },
        take: 6
      }
    }
  });

  if (!user) {
    return null;
  }

  const activeApplications = user.applications.filter((application) => application.status !== "SKIPPED");
  const fitScores = user.jobs.map((job) => job.fitScore).filter((score): score is number => score !== null);
  const averageFitScore =
    fitScores.length > 0 ? Math.round(fitScores.reduce((total, score) => total + score, 0) / fitScores.length) : null;
  const upcomingFollowUps = user.applications.filter((application) => application.followUpDate).slice(0, 4);
  const shortlistedJobs = user.jobs.filter((job) => (job.fitScore ?? 0) >= 80).slice(0, 4);
  const statusCounts = user.applications.reduce<Record<string, number>>((counts, application) => {
    counts[application.status] = (counts[application.status] ?? 0) + 1;
    return counts;
  }, {});
  const candidateJobs = await prisma.jobProcessed.findMany({
    where: {
      isDuplicate: false,
      authenticityScore: { gte: 60 }
    },
    orderBy: [{ lastSeenAt: "desc" }, { authenticityScore: "desc" }],
    take: 5000
  });
  const activeResume = user.resumes[0] ?? null;
  const officialCandidateJobs = candidateJobs.filter((job) => {
    if (job.sourceName !== "Top 30 Provider Search") {
      return true;
    }

    return isOfficialCareerUrl(job.url, job.company);
  });
  const recommendedJobs = activeResume
    ? rankJobsByResumeTags(officialCandidateJobs, activeResume.content, 24, activeResume.totalExperienceYears)
        .filter(isLocationEligible)
        .slice(0, 8)
    : [];

  return {
    user,
    activeResume,
    recommendedJobs,
    metrics: {
      totalJobs: user.jobs.length,
      appliedJobs: user.applications.filter((application) => application.status === "APPLIED").length,
      shortlistedJobs: shortlistedJobs.length,
      interviewPipeline: user.applications.filter((application) => application.status === "INTERVIEWING").length,
      averageFitScore,
      upcomingFollowUps: upcomingFollowUps.length
    },
    applications: user.applications,
    activeApplications,
    shortlistedJobs,
    upcomingFollowUps,
    statusCounts,
    recentActivity: user.activityLogs
  };
}
