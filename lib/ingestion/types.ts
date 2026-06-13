import type { RawJobInput } from "@/lib/intelligence/job-normalizer";

export type SourceConfig = {
  name: string;
  type: string;
  baseUrl?: string | null;
  config: Record<string, unknown>;
};

export type JobSourceAdapter = {
  type: string;
  fetchJobs: (source: SourceConfig) => Promise<RawJobInput[]>;
};
