import { NextResponse } from "next/server";
import { z } from "zod";
import { demoEmail } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";
import { generateCoverLetter } from "@/lib/cover-letter-generator";

const generateSchema = z.object({
  applicationId: z.string().min(1, "Select an application"),
  tone: z.enum(["professional", "concise", "warm"]),
  length: z.enum(["standard", "detailed"])
});

export async function POST(request: Request) {
  try {
    const payload = generateSchema.parse(await request.json());
    const user = await prisma.user.findUnique({ where: { email: demoEmail } });

    if (!user) {
      return NextResponse.json({ error: "Configured user not found. Run npm run db:seed." }, { status: 404 });
    }

    const application = await prisma.application.findFirst({
      where: { id: payload.applicationId, userId: user.id },
      include: {
        job: true,
        resume: true
      }
    });

    if (!application) {
      return NextResponse.json({ error: "Selected application was not found." }, { status: 404 });
    }

    const content = generateCoverLetter({
      candidateName: user.name,
      company: application.job.company,
      role: application.job.title,
      jobSummary: application.job.summary,
      fitExplanation: application.job.fitScoreExplanation,
      skills: application.job.skills,
      resumeLabel: application.resumeVersion ?? application.resume?.label ?? null,
      tone: payload.tone,
      length: payload.length
    });

    return NextResponse.json({
      applicationId: application.id,
      title: `${application.job.company} ${application.job.title} Cover Letter`,
      version: `draft-${new Date().toISOString().slice(0, 10)}`,
      content
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0]?.message ?? "Invalid generation request" }, { status: 400 });
    }

    console.error(error);
    return NextResponse.json({ error: "Could not generate cover letter" }, { status: 500 });
  }
}
