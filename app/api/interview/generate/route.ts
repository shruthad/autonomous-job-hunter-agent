import { NextResponse } from "next/server";
import { z } from "zod";
import { demoEmail } from "@/lib/demo-user";
import { generateInterviewQuestions } from "@/lib/interview-prep-generator";
import { prisma } from "@/lib/prisma";

const generateSchema = z.object({
  jobId: z.string().min(1, "Select a job"),
  categories: z.array(z.enum(["TECHNICAL", "BEHAVIORAL", "ML", "NLP", "LLM", "SQL"])).min(1),
  countPerCategory: z.number().int().min(1).max(2)
});

export async function POST(request: Request) {
  try {
    const payload = generateSchema.parse(await request.json());
    const user = await prisma.user.findUnique({ where: { email: demoEmail } });

    if (!user) {
      return NextResponse.json({ error: "Configured user not found. Run npm run db:seed." }, { status: 404 });
    }

    const job = await prisma.job.findFirst({
      where: { id: payload.jobId, userId: user.id }
    });

    if (!job) {
      return NextResponse.json({ error: "Selected job was not found." }, { status: 404 });
    }

    const generated = generateInterviewQuestions({
      role: job.title,
      company: job.company,
      skills: job.skills,
      categories: payload.categories,
      countPerCategory: payload.countPerCategory
    });

    await prisma.interviewQuestion.createMany({
      data: generated.map((question) => ({
        jobId: job.id,
        category: question.category,
        question: question.question,
        sampleAnswer: question.sampleAnswer
      }))
    });

    const savedQuestions = await prisma.interviewQuestion.findMany({
      where: { jobId: job.id },
      orderBy: { createdAt: "desc" },
      take: generated.length
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        type: "INTERVIEW_PREP_CREATED",
        message: `Generated ${generated.length} interview prep questions for ${job.title} at ${job.company}.`,
        metadata: JSON.stringify({ jobId: job.id, count: generated.length })
      }
    });

    return NextResponse.json({ job, questions: savedQuestions.reverse() });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0]?.message ?? "Invalid interview prep request" }, { status: 400 });
    }

    console.error(error);
    return NextResponse.json({ error: "Could not generate interview prep" }, { status: 500 });
  }
}
