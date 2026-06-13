CREATE TABLE IF NOT EXISTS "JobSource" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "baseUrl" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "config" TEXT NOT NULL DEFAULT '{}',
    "lastFetchedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS "JobRaw" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sourceId" TEXT NOT NULL,
    "externalId" TEXT,
    "sourceUrl" TEXT,
    "contentHash" TEXT NOT NULL,
    "title" TEXT,
    "company" TEXT,
    "location" TEXT,
    "rawPayload" TEXT NOT NULL,
    "firstSeenAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fetchedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "repostCount" INTEGER NOT NULL DEFAULT 0,
    "processingState" TEXT NOT NULL DEFAULT 'PENDING',
    CONSTRAINT "JobRaw_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "JobSource" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "JobProcessed" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "rawJobId" TEXT NOT NULL,
    "sourceName" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "location" TEXT,
    "url" TEXT,
    "salary" TEXT,
    "description" TEXT NOT NULL,
    "normalizedRole" TEXT,
    "detectedSkills" TEXT NOT NULL DEFAULT '[]',
    "locationCategory" TEXT NOT NULL,
    "remoteEligibilityScore" INTEGER NOT NULL,
    "indiaEligible" BOOLEAN NOT NULL DEFAULT false,
    "remoteEligibilityExplanation" TEXT NOT NULL,
    "freshnessScore" INTEGER NOT NULL DEFAULT 100,
    "duplicateKey" TEXT NOT NULL,
    "isDuplicate" BOOLEAN NOT NULL DEFAULT false,
    "duplicateOfId" TEXT,
    "firstSeenAt" DATETIME NOT NULL,
    "lastSeenAt" DATETIME NOT NULL,
    "processedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "JobProcessed_rawJobId_fkey" FOREIGN KEY ("rawJobId") REFERENCES "JobRaw" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "IngestionLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sourceId" TEXT,
    "sourceName" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" DATETIME,
    "fetchedCount" INTEGER NOT NULL DEFAULT 0,
    "insertedCount" INTEGER NOT NULL DEFAULT 0,
    "updatedCount" INTEGER NOT NULL DEFAULT 0,
    "duplicateCount" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    "metadata" TEXT NOT NULL DEFAULT '{}',
    CONSTRAINT "IngestionLog_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "JobSource" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "JobSource_name_key" ON "JobSource"("name");
CREATE UNIQUE INDEX IF NOT EXISTS "JobRaw_contentHash_key" ON "JobRaw"("contentHash");
CREATE UNIQUE INDEX IF NOT EXISTS "JobProcessed_rawJobId_key" ON "JobProcessed"("rawJobId");
CREATE INDEX IF NOT EXISTS "JobRaw_sourceId_idx" ON "JobRaw"("sourceId");
CREATE INDEX IF NOT EXISTS "JobRaw_lastSeenAt_idx" ON "JobRaw"("lastSeenAt");
CREATE INDEX IF NOT EXISTS "JobProcessed_locationCategory_idx" ON "JobProcessed"("locationCategory");
CREATE INDEX IF NOT EXISTS "JobProcessed_indiaEligible_idx" ON "JobProcessed"("indiaEligible");
CREATE INDEX IF NOT EXISTS "JobProcessed_duplicateKey_idx" ON "JobProcessed"("duplicateKey");
CREATE INDEX IF NOT EXISTS "JobProcessed_lastSeenAt_idx" ON "JobProcessed"("lastSeenAt");
CREATE INDEX IF NOT EXISTS "IngestionLog_startedAt_idx" ON "IngestionLog"("startedAt");
CREATE INDEX IF NOT EXISTS "IngestionLog_status_idx" ON "IngestionLog"("status");
