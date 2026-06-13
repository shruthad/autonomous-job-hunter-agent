import { fetchJsonWithRetry } from "@/lib/ingestion/http";
import type { JobSourceAdapter, SourceConfig } from "@/lib/ingestion/types";

type RemoteOkJob = {
  id?: string | number;
  url?: string;
  position?: string;
  company?: string;
  location?: string;
  description?: string;
  salary_min?: number;
  salary_max?: number;
  tags?: string[];
};

export const remoteOkAdapter: JobSourceAdapter = {
  type: "REMOTEOK",
  async fetchJobs(source: SourceConfig) {
    const data = await fetchJsonWithRetry<RemoteOkJob[]>(source.baseUrl ?? "https://remoteok.com/api", {
      cacheMs: 30 * 60 * 1000
    });

    return data
      .filter((job) => job.position && job.company)
      .filter((job) => {
        const text = `${job.position ?? ""} ${job.description ?? ""} ${(job.tags ?? []).join(" ")}`.toLowerCase();
        return /(ai|ml|machine learning|data scientist|nlp|llm|generative|spark|python)/.test(text);
      })
      .slice(0, 40)
      .map((job) => ({
        externalId: job.id ? String(job.id) : job.url,
        sourceUrl: job.url,
        title: job.position,
        company: job.company,
        location: job.location ?? "Remote",
        salary: job.salary_min || job.salary_max ? `$${job.salary_min ?? 0} - $${job.salary_max ?? 0}` : undefined,
        description: `${job.description ?? ""} ${(job.tags ?? []).join(", ")}`,
        rawPayload: job
      }));
  }
};
