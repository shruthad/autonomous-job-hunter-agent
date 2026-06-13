import { careerRelevancePattern, configList, configTerms } from "@/lib/ingestion/company-career-config";
import { registryAshbyBoards } from "@/lib/ingestion/company-registry";
import { fetchJsonWithRetry } from "@/lib/ingestion/http";
import type { JobSourceAdapter, SourceConfig } from "@/lib/ingestion/types";

type AshbyJob = {
  id?: string;
  title?: string;
  jobUrl?: string;
  location?: string | { name?: string };
  department?: string | { name?: string };
  team?: string | { name?: string };
  descriptionHtml?: string;
  descriptionPlain?: string;
  description?: string;
};

type AshbyResponse = {
  jobs?: AshbyJob[];
};

function cleanHtml(value: string | undefined) {
  return (value ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function named(value: string | { name?: string } | undefined) {
  return typeof value === "string" ? value : value?.name;
}

export const ashbyAdapter: JobSourceAdapter = {
  type: "ASHBY",
  async fetchJobs(source: SourceConfig) {
    const boards = configList(source.config.boards, registryAshbyBoards);
    const relevant = careerRelevancePattern(configTerms(source.config.relevanceTerms), {
      includeDefaults: !source.config.resumeDriven
    });
    const output = [];

    for (const board of boards) {
      try {
        const url = `https://api.ashbyhq.com/posting-api/job-board/${board}`;
        const data = await fetchJsonWithRetry<AshbyResponse>(url, { cacheMs: 30 * 60 * 1000 });

        for (const job of data.jobs ?? []) {
          const description = job.descriptionPlain ?? cleanHtml(job.descriptionHtml ?? job.description);
          const title = job.title;

          if (!title || !relevant.test(`${title} ${description}`)) {
            continue;
          }

          output.push({
            externalId: `${board}:${job.id ?? title}`,
            sourceUrl: job.jobUrl ?? `https://jobs.ashbyhq.com/${board}`,
            title,
            company: board,
            location: named(job.location),
            description,
            rawPayload: { board, ...job }
          });
        }
      } catch {
        continue;
      }
    }

    return output.slice(0, Number(source.config.maxJobs ?? 120));
  }
};
