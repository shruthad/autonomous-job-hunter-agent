import { extractAtsKeywords } from "@/lib/jd-analyzer";
import { prisma } from "@/lib/prisma";
import { demoEmail } from "@/lib/demo-user";
import { extractResumeRecommendationTags } from "@/lib/resume-extractor";

export async function getProfileData() {
  const user = await prisma.user.findUnique({
    where: { email: demoEmail },
    include: {
      resumes: { orderBy: { updatedAt: "desc" } },
      applications: { include: { job: true } }
    }
  });

  if (!user) {
    return null;
  }

  const activeResume = user.resumes[0] ?? null;
  const skills = activeResume ? extractResumeRecommendationTags(activeResume.content) : [];
  const keywords = activeResume ? extractAtsKeywords(activeResume.content, skills).slice(0, 16) : [];
  const targetRoles = Array.from(
    new Set(
      [activeResume?.targetRole, ...user.applications.map((application) => application.job.title)]
        .filter((value): value is string => Boolean(value))
        .slice(0, 8)
    )
  );

  return {
    user,
    activeResume,
    skills,
    keywords,
    targetRoles,
    applicationsCount: user.applications.length
  };
}
