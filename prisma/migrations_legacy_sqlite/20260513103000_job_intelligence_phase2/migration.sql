ALTER TABLE "JobProcessed" ADD COLUMN "authenticityScore" INTEGER NOT NULL DEFAULT 70;
ALTER TABLE "JobProcessed" ADD COLUMN "fakeProbability" INTEGER NOT NULL DEFAULT 30;
ALTER TABLE "JobProcessed" ADD COLUMN "trustLevel" TEXT NOT NULL DEFAULT 'Likely Real';
ALTER TABLE "JobProcessed" ADD COLUMN "authenticityExplanation" TEXT NOT NULL DEFAULT '';
ALTER TABLE "JobProcessed" ADD COLUMN "semanticMatchScore" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "JobProcessed" ADD COLUMN "skillMatchPct" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "JobProcessed" ADD COLUMN "experienceMatchPct" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "JobProcessed" ADD COLUMN "domainMatchPct" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "JobProcessed" ADD COLUMN "missingSkills" TEXT NOT NULL DEFAULT '[]';
ALTER TABLE "JobProcessed" ADD COLUMN "strongestSections" TEXT NOT NULL DEFAULT '[]';
ALTER TABLE "JobProcessed" ADD COLUMN "weakAreas" TEXT NOT NULL DEFAULT '[]';

CREATE TABLE IF NOT EXISTS "VectorMemory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "textHash" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'local-hashing',
    "dimensions" INTEGER NOT NULL,
    "vector" TEXT NOT NULL,
    "metadata" TEXT NOT NULL DEFAULT '{}',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "VectorMemory_entityType_entityId_key" ON "VectorMemory"("entityType", "entityId");
CREATE INDEX IF NOT EXISTS "VectorMemory_entityType_idx" ON "VectorMemory"("entityType");
CREATE INDEX IF NOT EXISTS "VectorMemory_textHash_idx" ON "VectorMemory"("textHash");
CREATE INDEX IF NOT EXISTS "JobProcessed_trustLevel_idx" ON "JobProcessed"("trustLevel");
CREATE INDEX IF NOT EXISTS "JobProcessed_semanticMatchScore_idx" ON "JobProcessed"("semanticMatchScore");
