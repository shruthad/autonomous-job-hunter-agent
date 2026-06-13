import { NextResponse } from "next/server";
import { z } from "zod";
import { demoEmail } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";

const saveSchema = z.object({
  applicationId: z.string().min(1, "Select an application"),
  title: z.string().min(2, "Title is required"),
  version: z.string().min(2, "Version is required"),
  content: z.string().min(120, "Cover letter content is too short")
});

export async function POST(request: Request) {
  try {
    const payload = saveSchema.parse(await request.json());
    const user = await prisma.user.findUnique({ where: { email: demoEmail } });

    if (!user) {
      return NextResponse.json({ error: "Configured user not found. Run npm run db:seed." }, { status: 404 });
    }

    const application = await prisma.application.findFirst({
      where: { id: payload.applicationId, userId: user.id },
      include: { job: true }
    });

    if (!application) {
      return NextResponse.json({ error: "Selected application was not found." }, { status: 404 });
    }

    const coverLetter = await prisma.coverLetter.create({
      data: {
        applicationId: application.id,
        title: payload.title,
        version: payload.version,
        content: payload.content
      }
    });

    await prisma.application.update({
      where: { id: application.id },
      data: {
        coverLetterVersion: coverLetter.version,
        notes: `Saved cover letter ${coverLetter.version}. ${application.notes ?? ""}`.trim()
      }
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        type: "COVER_LETTER_CREATED",
        message: `Saved ${coverLetter.version} cover letter for ${application.job.title} at ${application.job.company}.`,
        metadata: JSON.stringify({ applicationId: application.id, coverLetterId: coverLetter.id })
      }
    });

    return NextResponse.json({ coverLetter });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0]?.message ?? "Invalid cover letter payload" }, { status: 400 });
    }

    console.error(error);
    return NextResponse.json({ error: "Could not save cover letter" }, { status: 500 });
  }
}
