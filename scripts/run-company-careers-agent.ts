import { runJobIngestion } from "@/lib/ingestion/pipeline";

process.env.INGESTION_ENABLED_SOURCES =
  process.env.COMPANY_CAREER_SOURCES ??
  "Amazon Careers,Atlassian Careers,Greenhouse Boards,Lever Companies,Ashby Boards,SmartRecruiters Companies,Top 30 Provider Search";

runJobIngestion()
  .then((logs) => {
    console.table(
      logs.map((log) => ({
        source: log.sourceName,
        status: log.status,
        fetched: log.fetchedCount,
        inserted: log.insertedCount,
        updated: log.updatedCount,
        duplicates: log.duplicateCount,
        error: log.errorMessage ?? ""
      }))
    );
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
