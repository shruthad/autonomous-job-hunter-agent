import { NextResponse } from "next/server";
import { z } from "zod";
import { demoEmail } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";
import { extractResumeProfile } from "@/lib/resume-extractor";
import { upsertVectorMemory } from "@/lib/vector-memory";

const schema = z.object({
  label: z.string().min(2).max(80),
  targetRole: z.string().max(120).optional(),
  totalExperienceYears: z.number().min(0).max(60).nullable().optional(),
  content: z.string().min(120, "Resume content must be at least 120 characters.")
});

export async function POST(request: Request) {
  try {
    const payload = schema.parse(await request.json());
    const user = await prisma.user.findUnique({ where: { email: demoEmail } });

    if (!user) {
      return NextResponse.json({ error: "Configured user not found. Run npm run db:seed." }, { status: 404 });
    }

    const extracted = await extractResumeProfile(payload.content);

    const resume = await prisma.resume.create({
      data: {
        userId: user.id,
        label: payload.label,
        targetRole: payload.targetRole || extracted.targetRole || null,
        totalExperienceYears: payload.totalExperienceYears ?? null,
        content: extracted.extractedText
      }
    });

    await upsertVectorMemory({
      entityType: "resume",
      entityId: resume.id,
      text: resume.content,
      metadata: {
        label: resume.label,
        targetRole: resume.targetRole,
        totalExperienceYears: resume.totalExperienceYears,
        extractionMode: extracted.extractionMode,
        skills: extracted.skills
      }
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        type: "RESUME_ANALYZED",
        message: `Uploaded resume profile: ${resume.label}.`,
        metadata: JSON.stringify({ resumeId: resume.id, targetRole: resume.targetRole, totalExperienceYears: resume.totalExperienceYears })
      }
    });

    return NextResponse.json({ resume, extracted });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0]?.message ?? "Invalid resume payload" }, { status: 400 });
    }

    console.error(error);
    return NextResponse.json({ error: "Could not save resume profile." }, { status: 500 });
  }
}
