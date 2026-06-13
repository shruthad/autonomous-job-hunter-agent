import { amazonJobsAdapter } from "@/lib/ingestion/sources/amazon";
import { ashbyAdapter } from "@/lib/ingestion/sources/ashby";
import { atlassianCareersAdapter } from "@/lib/ingestion/sources/atlassian";
import { greenhouseAdapter } from "@/lib/ingestion/sources/greenhouse";
import { jobSearchProviderAdapter } from "@/lib/ingestion/sources/job-search-provider";
import { leverAdapter } from "@/lib/ingestion/sources/lever";
import { remoteOkAdapter } from "@/lib/ingestion/sources/remoteok";
import { smartRecruitersAdapter } from "@/lib/ingestion/sources/smartrecruiters";
import { workdayAdapter } from "@/lib/ingestion/sources/workday";
import type { JobSourceAdapter } from "@/lib/ingestion/types";

const adapters = [
  remoteOkAdapter,
  greenhouseAdapter,
  leverAdapter,
  ashbyAdapter,
  smartRecruitersAdapter,
  jobSearchProviderAdapter,
  workdayAdapter,
  amazonJobsAdapter,
  atlassianCareersAdapter
];

export function getAdapter(type: string): JobSourceAdapter | undefined {
  return adapters.find((adapter) => adapter.type === type);
}
