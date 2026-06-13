import { fetchJsonWithRetry } from "@/lib/ingestion/http";
import { registryLeverCompanies } from "@/lib/ingestion/company-registry";
import { careerRelevancePattern, configTerms } from "@/lib/ingestion/company-career-config";
import type { JobSourceAdapter, SourceConfig } from "@/lib/ingestion/types";

type LeverJob = {
  id: string;
  text: string;
  hostedUrl: string;
  categories?: {
    location?: string;
    team?: string;
    commitment?: string;
  };
  descriptionPlain?: string;
  lists?: Array<{ text: string; content: string }>;
};

export const leverAdapter: JobSourceAdapter = {
  type: "LEVER",
  async fetchJobs(source: SourceConfig) {
    const companies =
      Array.isArray(source.config.companies) && source.config.companies.length
        ? (source.config.companies as string[])
        : registryLeverCompanies;
    const jobs = [];
    const relevant = careerRelevancePattern(configTerms(source.config.relevanceTerms), {
      includeDefaults: !source.config.resumeDriven
    });

    for (const company of companies) {
      try {
        const url = `https://api.lever.co/v0/postings/${company}?mode=json`;
        const data = await fetchJsonWithRetry<LeverJob[]>(url, { cacheMs: 30 * 60 * 1000 });
        jobs.push(
          ...data
            .filter((job) => {
              const description = `${job.descriptionPlain ?? ""} ${(job.lists ?? []).map((list) => `${list.text} ${list.content}`).join(" ")}`;
              return relevant.test(`${job.text} ${description}`);
            })
            .map((job) => ({
              externalId: `${company}:${job.id}`,
              sourceUrl: job.hostedUrl,
              title: job.text,
              company,
              location: job.categories?.location,
              description: `${job.descriptionPlain ?? ""} ${(job.lists ?? []).map((list) => `${list.text} ${list.content}`).join(" ")}`,
              rawPayload: { company, ...job }
            }))
        );
      } catch {
        continue;
      }
    }

    return jobs.slice(0, Number(source.config.maxJobs ?? 140));
  }
};
