import { NextResponse } from "next/server";
import { runJobIngestion } from "@/lib/ingestion/pipeline";

export async function POST() {
  const logs = await runJobIngestion();
  return NextResponse.json({
    logs: logs.map((log) => ({
      sourceName: log.sourceName,
      status: log.status,
      fetchedCount: log.fetchedCount,
      insertedCount: log.insertedCount,
      updatedCount: log.updatedCount,
      duplicateCount: log.duplicateCount,
      errorMessage: log.errorMessage
    }))
  });
}
