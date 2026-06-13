import { NextResponse } from "next/server";
import { demoEmail } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    const [user, processedJob] = await Promise.all([
      prisma.user.findUnique({ where: { email: demoEmail } }),
      prisma.jobProcessed.findUnique({ where: { id: params.id } })
    ]);

    if (!user || !processedJob) {
      return NextResponse.json({ error: "User or intelligence job not found." }, { status: 404 });
    }

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        type: "APPLICATION_UPDATED",
        message: `Skipped ${processedJob.title} at ${processedJob.company} from Job Intelligence.`,
        metadata: JSON.stringify({ processedJobId: processedJob.id, reason: "Skipped from intelligence UI" })
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not skip intelligence job." }, { status: 500 });
  }
}
