import { runJobIngestion } from "../lib/ingestion/pipeline";
import { prisma } from "../lib/prisma";

async function main() {
  const logs = await runJobIngestion();
  console.table(
    logs.map((log) => ({
      source: log.sourceName,
      status: log.status,
      fetched: log.fetchedCount,
      inserted: log.insertedCount,
      updated: log.updatedCount,
      duplicates: log.duplicateCount
    }))
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
