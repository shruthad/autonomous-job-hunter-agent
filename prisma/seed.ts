import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { appUserEmail, appUserName, appUserPassword } from "../lib/demo-user";
import { defaultJobSources } from "../lib/ingestion/default-sources";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash(appUserPassword, 10);

  const user = await prisma.user.upsert({
    where: { email: appUserEmail },
    update: {
      name: appUserName,
      passwordHash
    },
    create: {
      name: appUserName,
      email: appUserEmail,
      passwordHash
    }
  });

  for (const source of defaultJobSources) {
    await prisma.jobSource.upsert({
      where: { name: source.name },
      update: {
        type: source.type,
        baseUrl: source.baseUrl ?? null,
        enabled: source.enabled,
        config: JSON.stringify(source.config ?? {})
      },
      create: {
        name: source.name,
        type: source.type,
        baseUrl: source.baseUrl ?? null,
        enabled: source.enabled,
        config: JSON.stringify(source.config ?? {})
      }
    });
  }

  await prisma.activityLog.create({
    data: {
      userId: user.id,
      type: "SETUP_COMPLETED",
      message: "Configured app user and job sources. Upload a resume and run ingestion to populate live data.",
      metadata: JSON.stringify({ email: appUserEmail, sourceCount: defaultJobSources.length })
    }
  });

  console.log(`Configured user ${appUserEmail} and ${defaultJobSources.length} job sources.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
