import { careerRelevancePattern, configList, defaultCareerQueries, configTerms } from "@/lib/ingestion/company-career-config";
import { registryWorkdayCompanies } from "@/lib/ingestion/company-registry";
import type { JobSourceAdapter, SourceConfig } from "@/lib/ingestion/types";

type WorkdayCompany = {
  company: string;
  tenant: string;
  shard: string;
  site: string;
  careerUrl?: string;
};

type WorkdayPosting = {
  title?: string;
  externalPath?: string;
  locationsText?: string;
  postedOn?: string;
  remoteType?: string;
  bulletFields?: string[];
};

type WorkdayListResponse = {
  jobPostings?: WorkdayPosting[];
};

type WorkdayDetailResponse = {
  jobPostingInfo?: {
    id?: string;
    title?: string;
    jobDescription?: string;
    location?: string;
    startDate?: string;
    timeType?: string;
    jobReqId?: string;
    externalUrl?: string;
  };
  hiringOrganization?: {
    name?: string;
  };
};

function cleanHtml(value: string | undefined) {
  return (value ?? "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#xa0;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, "\"")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchWorkdayJson<T>(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "AutonomousJobHunterAgent/1.0 (+https://localhost; structured public career ingestion)",
      ...init?.headers
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} from ${url}`);
  }

  return (await response.json()) as T;
}

function workdayBase(company: WorkdayCompany) {
  return `https://${company.tenant}.${company.shard ?? "wd5"}.myworkdayjobs.com/wday/cxs/${company.tenant}/${company.site}`;
}

function publicUrl(company: WorkdayCompany, externalPath: string) {
  return `https://${company.tenant}.${company.shard ?? "wd5"}.myworkdayjobs.com/${company.site}${externalPath}`;
}

function configuredCompanies(value: unknown): WorkdayCompany[] {
  if (!Array.isArray(value)) {
    return registryWorkdayCompanies;
  }

  const companies = value
    .map((item): WorkdayCompany | null => {
      if (typeof item !== "object" || !item) {
        return null;
      }
      const candidate = item as Partial<WorkdayCompany>;
      if (!candidate.company || !candidate.tenant || !candidate.site) {
        return null;
      }
      return {
        company: candidate.company,
        tenant: candidate.tenant,
        shard: candidate.shard ?? "wd5",
        site: candidate.site,
        careerUrl: candidate.careerUrl
      };
    })
    .filter((item): item is WorkdayCompany => Boolean(item));

  return companies.length ? companies : registryWorkdayCompanies;
}

export const workdayAdapter: JobSourceAdapter = {
  type: "WORKDAY",
  async fetchJobs(source: SourceConfig) {
    const companies = configuredCompanies(source.config.companies);
    const queries = configList(source.config.queries, defaultCareerQueries);
    const relevant = careerRelevancePattern(["mlops", "ai strategy", "analytics engineer", ...configTerms(source.config.relevanceTerms)], {
      includeDefaults: !source.config.resumeDriven
    });
    const seen = new Set<string>();
    const output = [];

    for (const company of companies) {
      for (const query of queries) {
        let list: WorkdayListResponse;

        try {
          list = await fetchWorkdayJson<WorkdayListResponse>(`${workdayBase(company)}/jobs`, {
            method: "POST",
            body: JSON.stringify({
              appliedFacets: {},
              limit: Number(source.config.listLimit ?? 5),
              offset: 0,
              searchText: query
            })
          });
        } catch {
          continue;
        }

        for (const posting of list.jobPostings ?? []) {
          if (!posting.externalPath || seen.has(posting.externalPath)) {
            continue;
          }

          seen.add(posting.externalPath);

          try {
            const detail = await fetchWorkdayJson<WorkdayDetailResponse>(`${workdayBase(company)}${posting.externalPath}`);
            const info = detail.jobPostingInfo;
            const title = info?.title ?? posting.title;
            const description = cleanHtml(info?.jobDescription);

            if (!title || !relevant.test(`${title} ${description}`)) {
              continue;
            }

            output.push({
              externalId: `${company.company}:${info?.jobReqId ?? info?.id ?? posting.externalPath}`,
              sourceUrl: info?.externalUrl ?? publicUrl(company, posting.externalPath),
              title,
              company: company.company,
              location: info?.location ?? posting.locationsText,
              description,
              rawPayload: {
                company,
                query,
                linkQuality: "official_ats",
                careerUrl: company.careerUrl,
                posting,
                detail
              }
            });
          } catch {
            continue;
          }
        }
      }
    }

    return output.slice(0, Number(source.config.maxJobs ?? 120));
  }
};
