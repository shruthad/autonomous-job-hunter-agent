import { demoEmail } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";

export async function getCoverLetterData() {
  return prisma.user.findUnique({
    where: { email: demoEmail },
    include: {
      applications: {
        orderBy: [{ updatedAt: "desc" }],
        include: {
          job: true,
          resume: true,
          coverLetters: {
            orderBy: { createdAt: "desc" },
            take: 3
          }
        }
      }
    }
  });
}
