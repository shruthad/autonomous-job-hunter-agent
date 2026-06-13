import { NextResponse } from "next/server";
import { demoEmail } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    const [user, processedJob] = await Promise.all([
      prisma.user.findUnique({
        where: { email: demoEmail },
        include: { resumes: { orderBy: { updatedAt: "desc" }, take: 1 } }
      }),
      prisma.jobProcessed.findUnique({ where: { id: params.id } })
    ]);

    if (!user || !processedJob) {
      return NextResponse.json({ error: "User or intelligence job not found." }, { status: 404 });
    }

    const existingJob = processedJob.url
      ? await prisma.job.findFirst({
          where: {
            userId: user.id,
            link: processedJob.url
          },
          include: { application: true }
        })
      : null;

    const followUpDate = new Date();
    followUpDate.setDate(followUpDate.getDate() + 7);

    const job =
      existingJob ??
      (await prisma.job.create({
        data: {
          userId: user.id,
          title: processedJob.title,
          company: processedJob.company,
          location: processedJob.location,
          link: processedJob.url,
          salary: processedJob.salary,
          description: processedJob.description,
          summary: `${processedJob.normalizedRole ?? processedJob.title} from ${processedJob.sourceName}.`,
          skills: processedJob.detectedSkills,
          fitScore: processedJob.semanticMatchScore || null,
          fitScoreExplanation: `Semantic match ${processedJob.semanticMatchScore}%. Trust: ${processedJob.trustLevel}. Remote eligibility: ${processedJob.remoteEligibilityScore}%.`,
          recommendation: processedJob.semanticMatchScore >= 70 && processedJob.authenticityScore >= 65 ? "Apply" : "Consider",
          atsKeywords: processedJob.detectedSkills
        },
        include: { application: true }
      }));

    const application =
      job.application ??
      (await prisma.application.create({
        data: {
          userId: user.id,
          jobId: job.id,
          resumeId: user.resumes[0]?.id ?? null,
          status: "SAVED",
          followUpDate,
          notes: `Saved from Job Intelligence. Trust: ${processedJob.trustLevel}. Missing skills: ${processedJob.missingSkills}`,
          resumeVersion: user.resumes[0]?.label ?? null
        }
      }));

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        type: "JOB_CREATED",
        message: `Saved ${processedJob.title} at ${processedJob.company} from Job Intelligence.`,
        metadata: JSON.stringify({ processedJobId: processedJob.id, jobId: job.id, applicationId: application.id })
      }
    });

    return NextResponse.json({ job, application });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not save intelligence job." }, { status: 500 });
  }
}
