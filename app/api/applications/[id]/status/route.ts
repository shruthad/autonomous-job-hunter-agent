import { NextResponse } from "next/server";
import { z } from "zod";
import { applicationStatuses } from "@/lib/domain";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  status: z.enum(applicationStatuses)
});

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const payload = schema.parse(await request.json());
    const application = await prisma.application.update({
      where: { id: params.id },
      data: {
        status: payload.status,
        appliedDate: payload.status === "APPLIED" ? new Date() : undefined
      },
      include: { job: true }
    });

    await prisma.activityLog.create({
      data: {
        userId: application.userId,
        type: "APPLICATION_UPDATED",
        message: `Moved ${application.job.title} at ${application.job.company} to ${payload.status}.`,
        metadata: JSON.stringify({ applicationId: application.id, status: payload.status })
      }
    });

    return NextResponse.json({ application });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid application status." }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "Could not update application status." }, { status: 500 });
  }
}
