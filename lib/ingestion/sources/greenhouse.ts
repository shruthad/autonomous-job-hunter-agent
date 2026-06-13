import { fetchJsonWithRetry } from "@/lib/ingestion/http";
import { registryGreenhouseBoards } from "@/lib/ingestion/company-registry";
import { careerRelevancePattern, configTerms } from "@/lib/ingestion/company-career-config";
import type { JobSourceAdapter, SourceConfig } from "@/lib/ingestion/types";

type GreenhouseResponse = {
  jobs?: Array<{
    id: number;
    title: string;
    absolute_url: string;
    location?: { name?: string };
    content?: string;
    metadata?: Array<{ name: string; value: string }>;
  }>;
};

export const greenhouseAdapter: JobSourceAdapter = {
  type: "GREENHOUSE",
  async fetchJobs(source: SourceConfig) {
    const boards = Array.isArray(source.config.boards) && source.config.boards.length ? (source.config.boards as string[]) : registryGreenhouseBoards;
    const jobs = [];
    const relevant = careerRelevancePattern(configTerms(source.config.relevanceTerms), {
      includeDefaults: !source.config.resumeDriven
    });

    for (const board of boards) {
      try {
        const url = `https://boards-api.greenhouse.io/v1/boards/${board}/jobs?content=true`;
        const data = await fetchJsonWithRetry<GreenhouseResponse>(url, { cacheMs: 30 * 60 * 1000 });
        jobs.push(
          ...(data.jobs ?? [])
            .filter((job) => relevant.test(`${job.title} ${job.content ?? ""}`))
            .map((job) => ({
              externalId: `${board}:${job.id}`,
              sourceUrl: job.absolute_url,
              title: job.title,
              company: board,
              location: job.location?.name,
              description: job.content,
              rawPayload: { board, ...job }
            }))
        );
      } catch {
        continue;
      }
    }

    return jobs.slice(0, Number(source.config.maxJobs ?? 180));
  }
};
