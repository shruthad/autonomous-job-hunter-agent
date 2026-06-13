import { configList, defaultCareerLocations, defaultCareerQueries, careerRelevancePattern, configTerms } from "@/lib/ingestion/company-career-config";
import { fetchJsonWithRetry } from "@/lib/ingestion/http";
import type { JobSourceAdapter, SourceConfig } from "@/lib/ingestion/types";

type AmazonSearchResponse = {
  jobs?: AmazonJob[];
};

type AmazonJob = {
  id?: string | number;
  title?: string;
  normalized_title?: string;
  company_name?: string;
  location?: string;
  normalized_location?: string;
  job_path?: string;
  description?: string;
  basic_qualifications?: string;
  preferred_qualifications?: string;
  updated_time?: string;
  team?: string;
};

function amazonJobUrl(job: AmazonJob) {
  if (job.job_path?.startsWith("http")) {
    return job.job_path;
  }
  if (job.job_path) {
    return `https://www.amazon.jobs${job.job_path}`;
  }
  return job.id ? `https://www.amazon.jobs/en/jobs/${job.id}` : undefined;
}

export const amazonJobsAdapter: JobSourceAdapter = {
  type: "AMAZON_JOBS",
  async fetchJobs(source: SourceConfig) {
    const queries = configList(source.config.queries, defaultCareerQueries);
    const locations = configList(source.config.locations, defaultCareerLocations);
    const limit = Number(source.config.resultLimit ?? 12);
    const relevant = careerRelevancePattern(configTerms(source.config.relevanceTerms), {
      includeDefaults: !source.config.resumeDriven
    });
    const seen = new Set<string>();
    const output = [];

    for (const query of queries) {
      for (const location of locations) {
        const params = new URLSearchParams({
          base_query: query,
          loc_query: location,
          result_limit: String(limit),
          sort: "relevant"
        });
        const url = `https://www.amazon.jobs/en/search.json?${params.toString()}`;
        const data = await fetchJsonWithRetry<AmazonSearchResponse>(url, { cacheMs: 30 * 60 * 1000 });

        for (const job of data.jobs ?? []) {
          const title = job.title ?? job.normalized_title;
          const description = `${job.description ?? ""} ${job.basic_qualifications ?? ""} ${job.preferred_qualifications ?? ""}`;
          const key = String(job.id ?? `${title}:${job.location}`);

          if (!title || !relevant.test(`${title} ${description}`) || seen.has(key)) {
            continue;
          }

          seen.add(key);
          output.push({
            externalId: `amazon:${key}`,
            sourceUrl: amazonJobUrl(job),
            title,
            company: job.company_name ?? "Amazon",
            location: job.location ?? job.normalized_location,
            description,
            rawPayload: { query, location, ...job }
          });
        }
      }
    }

    return output.slice(0, Number(source.config.maxJobs ?? 80));
  }
};
