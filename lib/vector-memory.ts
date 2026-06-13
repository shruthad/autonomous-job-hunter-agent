import { prisma } from "@/lib/prisma";
import {
  cosineSimilarity,
  embedTextLocally,
  localEmbeddingDimensions,
  parseVector,
  serializeVector,
  textHash
} from "@/lib/intelligence/local-embeddings";

export async function upsertVectorMemory({
  entityType,
  entityId,
  text,
  metadata = {}
}: {
  entityType: string;
  entityId: string;
  text: string;
  metadata?: Record<string, unknown>;
}) {
  const hash = textHash(text);
  const vector = serializeVector(embedTextLocally(text));

  return prisma.vectorMemory.upsert({
    where: { entityType_entityId: { entityType, entityId } },
    update: {
      textHash: hash,
      dimensions: localEmbeddingDimensions,
      vector,
      metadata: JSON.stringify(metadata)
    },
    create: {
      entityType,
      entityId,
      textHash: hash,
      dimensions: localEmbeddingDimensions,
      vector,
      metadata: JSON.stringify(metadata)
    }
  });
}

export async function searchVectorMemory({
  query,
  entityType,
  limit = 8
}: {
  query: string;
  entityType?: string;
  limit?: number;
}) {
  const queryVector = embedTextLocally(query);
  const memories = await prisma.vectorMemory.findMany({
    where: entityType ? { entityType } : undefined,
    take: 250,
    orderBy: { updatedAt: "desc" }
  });

  return memories
    .map((memory) => ({
      ...memory,
      similarity: cosineSimilarity(queryVector, parseVector(memory.vector))
    }))
    .sort((left, right) => right.similarity - left.similarity)
    .slice(0, limit);
}
