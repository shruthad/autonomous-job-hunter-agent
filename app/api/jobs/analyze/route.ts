import { NextResponse } from "next/server";
import { z } from "zod";
import { demoEmail } from "@/lib/demo-user";
import { analyzeJobDescription } from "@/lib/jd-analyzer";
import { prisma } from "@/lib/prisma";

const jobSchema = z.object({
  title: z.string().min(2, "Role title is required"),
  company: z.string().min(2, "Company is required"),
  location: z.string().optional(),
  link: z.string().url("Enter a valid job link").optional().or(z.literal("")),
  salary: z.string().optional(),
  description: z.string().min(80, "Paste at least 80 characters of job description")
});

export async function POST(request: Request) {
  try {
    const payload = jobSchema.parse(await request.json());
    const user = await prisma.user.findUnique({
      where: { email: demoEmail },
      include: { resumes: { orderBy: { createdAt: "desc" }, take: 1 } }
    });

    if (!user) {
      return NextResponse.json({ error: "Configured user not found. Run npm run db:seed." }, { status: 404 });
    }

    const analysis = analyzeJobDescription(payload.description);
    const followUpDate = new Date();
    followUpDate.setDate(followUpDate.getDate() + 7);

    const job = await prisma.job.create({
      data: {
        userId: user.id,
        title: payload.title,
        company: payload.company,
        location: payload.location || null,
        link: payload.link || null,
        salary: payload.salary || null,
        description: payload.description,
        summary: analysis.summary,
        skills: JSON.stringify(analysis.skills),
        fitScore: analysis.fitScore,
        fitScoreExplanation: analysis.fitScoreExplanation,
        recommendation: analysis.recommendation,
        atsKeywords: JSON.stringify(analysis.atsKeywords),
        application: {
          create: {
            userId: user.id,
            resumeId: user.resumes[0]?.id ?? null,
            status: analysis.recommendation === "Apply" ? "SAVED" : "SKIPPED",
            followUpDate: analysis.recommendation === "Apply" ? followUpDate : null,
            notes:
              analysis.recommendation === "Apply"
                ? "Review AI fit explanation, tailor resume bullets, then apply."
                : "Skipped by JD analyzer due to lower target-role alignment.",
            resumeVersion: user.resumes[0]?.label ?? null
          }
        },
        skillGaps: {
          create: analysis.missingSignals.map((skill) => ({
            skill,
            evidence: "This target skill was not strongly detected in the pasted JD.",
            recommendation: "Only add this if you see it in the JD or want to strengthen adjacent positioning."
          }))
        }
      },
      include: {
        application: true,
        skillGaps: true
      }
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        type: "JOB_ANALYZED",
        message: `Analyzed ${payload.title} at ${payload.company}: ${analysis.fitScore}% fit, ${analysis.recommendation}.`,
        metadata: JSON.stringify({ jobId: job.id, fitScore: analysis.fitScore, recommendation: analysis.recommendation })
      }
    });

    return NextResponse.json({ job, analysis });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0]?.message ?? "Invalid job payload" }, { status: 400 });
    }

    console.error(error);
    return NextResponse.json({ error: "Could not analyze and save job" }, { status: 500 });
  }
}
