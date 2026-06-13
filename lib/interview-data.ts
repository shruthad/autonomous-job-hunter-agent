import { demoEmail } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";

export async function getInterviewPrepData() {
  return prisma.user.findUnique({
    where: { email: demoEmail },
    include: {
      jobs: {
        orderBy: [{ fitScore: "desc" }, { createdAt: "desc" }],
        include: {
          interviewQuestions: {
            orderBy: { createdAt: "desc" },
            take: 6
          },
          application: true
        }
      }
    }
  });
}
