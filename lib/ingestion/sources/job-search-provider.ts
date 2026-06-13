import { configList, defaultCareerLocations, defaultCareerQueries } from "@/lib/ingestion/company-career-config";
import { registryProviderSearchCompanies } from "@/lib/ingestion/company-registry";
import { fetchJsonWithRetry } from "@/lib/ingestion/http";
import { careerUrlFor, hostname, isLowTrustUrl, isOfficialCareerUrl, officialDomainsFor } from "@/lib/ingestion/official-career-links";
import type { JobSourceAdapter, SourceConfig } from "@/lib/ingestion/types";

type ProviderJob = {
  title?: string;
  company_name?: string;
  company?: string;
  location?: string;
  description?: string;
  snippet?: string;
  job_id?: string;
  id?: string;
  related_links?: Array<{ link?: string; text?: string }>;
  apply_options?: Array<{ link?: string; title?: string }>;
  detected_extensions?: {
    posted_at?: string;
    schedule_type?: string;
    work_from_home?: boolean;
  };
};

type SerpApiResponse = {
  jobs_results?: ProviderJob[];
};

type SearchApiResponse = {
  jobs?: ProviderJob[];
  jobs_results?: ProviderJob[];
  organic_results?: OrganicSearchResult[];
};

type OrganicSearchResult = {
  title?: string;
  link?: string;
  snippet?: string;
  displayed_link?: string;
};

type ProviderOrganicResponse = {
  organic_results?: OrganicSearchResult[];
};

const genericAtsDomains = new Set(["boards.greenhouse.io", "jobs.ashbyhq.com", "jobs.lever.co", "jobs.smartrecruiters.com", "apply.workable.com"]);

function allJobLinks(job: ProviderJob) {
  return [...(job.apply_options ?? []).map((option) => option.link), ...(job.related_links ?? []).map((link) => link.link)].filter(
    (link): link is string => Boolean(link)
  );
}

function sourceUrl(job: ProviderJob, company: string) {
  const links = allJobLinks(job);
  const officialLink = links.find((link) => isOfficialCareerUrl(link, company));

  return officialLink;
}

function hasOfficialApplyLink(job: ProviderJob, company: string) {
  return allJobLinks(job).some((link) => isOfficialCareerUrl(link, company));
}

function queryFor(company: string, keyword: string, location: string) {
  return `${keyword} ${company} careers ${location}`;
}

function cleanTitle(value: string | undefined, company: string, keyword: string) {
  const title = (value ?? "")
    .replace(/\s*[-|]\s*(Careers|Jobs|Job Search).*/i, "")
    .replace(new RegExp(`\\b${company.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"), "")
    .replace(/\s+/g, " ")
    .trim();

  return title || `${keyword} role`;
}

function jobDetailUrl(url: string | undefined | null) {
  if (!url || isLowTrustUrl(url)) {
    return false;
  }

  try {
    const parsed = new URL(url);
    const path = parsed.pathname.toLowerCase();
    const query = parsed.search.toLowerCase();

    return (
      /\/job(s)?\//.test(path) ||
      /\/details\//.test(path) ||
      /\/job\//.test(path) ||
      /\/candidateexperience\/.*\/job\//.test(path) ||
      /\/careers\/.*\/job/.test(path) ||
      /\/positions\//.test(path) ||
      /\/openings\//.test(path) ||
      query.includes("job") ||
      query.includes("req")
    );
  } catch {
    return false;
  }
}

function companyNameLooksRight(companyName: string, requestedCompany: string) {
  const left = companyName.toLowerCase();
  const right = requestedCompany.toLowerCase();
  const primaryToken = right.split(/\s+/)[0];

  return left.includes(right) || left.includes(primaryToken) || right.includes(left);
}

function preferredSearchSites(company: string) {
  const careerUrl = careerUrlFor(company);
  const careerHost = hostname(careerUrl);
  const domains = officialDomainsFor(company);
  const companyOwned = domains.filter((domain) => !genericAtsDomains.has(domain));
  const ats = domains.filter((domain) => genericAtsDomains.has(domain));
  const sites = [careerUrl, careerHost, ...companyOwned, ...ats].filter((site): site is string => Boolean(site));
  const seen = new Set<string>();

  return sites
    .map((site) => site.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, ""))
    .filter((site) => {
      const key = site.toLowerCase();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    })
    .slice(0, 3);
}

function organicQueryFor(company: string, keyword: string, location: string, site: string) {
  return `site:${site} "${company}" "${keyword}" job "${location}"`;
}

async function fetchProviderJobs({
  provider,
  query,
  location
}: {
  provider: string;
  query: string;
  location: string;
}) {
  if (provider === "searchapi") {
    const apiKey = process.env.SEARCHAPI_API_KEY;
    if (!apiKey) {
      throw new Error("SEARCHAPI_API_KEY is required for Top 30 Provider Search when JOB_SEARCH_PROVIDER=searchapi.");
    }

    const params = new URLSearchParams({
      engine: "google_jobs",
      q: query,
      location,
      api_key: apiKey
    });
    const data = await fetchJsonWithRetry<SearchApiResponse>(`https://www.searchapi.io/api/v1/search?${params.toString()}`, {
      cacheMs: 60 * 60 * 1000
    });
    return data.jobs_results ?? data.jobs ?? [];
  }

  const apiKey = process.env.SERPAPI_API_KEY;
  if (!apiKey) {
    throw new Error("SERPAPI_API_KEY is required for Top 30 Provider Search. Add SERPAPI_API_KEY or set JOB_SEARCH_PROVIDER=searchapi with SEARCHAPI_API_KEY.");
  }

  const params = new URLSearchParams({
    engine: "google_jobs",
    q: query,
    location,
    api_key: apiKey
  });
  const data = await fetchJsonWithRetry<SerpApiResponse>(`https://serpapi.com/search?${params.toString()}`, {
    cacheMs: 60 * 60 * 1000
  });
  return data.jobs_results ?? [];
}

async function fetchProviderOrganicResults({
  provider,
  query
}: {
  provider: string;
  query: string;
}) {
  if (provider === "searchapi") {
    const apiKey = process.env.SEARCHAPI_API_KEY;
    if (!apiKey) {
      throw new Error("SEARCHAPI_API_KEY is required for official web-search fallback when JOB_SEARCH_PROVIDER=searchapi.");
    }

    const params = new URLSearchParams({
      engine: "google",
      q: query,
      num: "10",
      api_key: apiKey
    });
    const data = await fetchJsonWithRetry<SearchApiResponse>(`https://www.searchapi.io/api/v1/search?${params.toString()}`, {
      cacheMs: 60 * 60 * 1000
    });
    return data.organic_results ?? [];
  }

  const apiKey = process.env.SERPAPI_API_KEY;
  if (!apiKey) {
    throw new Error("SERPAPI_API_KEY is required for official web-search fallback.");
  }

  const params = new URLSearchParams({
    engine: "google",
    q: query,
    num: "10",
    api_key: apiKey
  });
  const data = await fetchJsonWithRetry<ProviderOrganicResponse>(`https://serpapi.com/search?${params.toString()}`, {
    cacheMs: 60 * 60 * 1000
  });
  return data.organic_results ?? [];
}

export const jobSearchProviderAdapter: JobSourceAdapter = {
  type: "JOB_SEARCH_PROVIDER",
  async fetchJobs(source: SourceConfig) {
    const provider = String(source.config.provider ?? process.env.JOB_SEARCH_PROVIDER ?? "serpapi").toLowerCase();
    const companies = configList(source.config.companies, registryProviderSearchCompanies);
    const queries = configList(source.config.queries, defaultCareerQueries).slice(0, Number(source.config.queriesPerCompany ?? 2));
    const locations = configList(source.config.locations, defaultCareerLocations).slice(0, Number(source.config.locationsPerQuery ?? 2));
    const organicFallbackQueriesPerCompany = Number(source.config.organicFallbackQueriesPerCompany ?? 2);
    const output = [];
    const seen = new Set<string>();
    let attemptedRequests = 0;
    let successfulRequests = 0;

    for (const company of companies.slice(0, Number(source.config.maxCompanies ?? companies.length))) {
      const companyOutputStart = output.length;

      for (const keyword of queries) {
        for (const location of locations) {
          const query = queryFor(company, keyword, location);
          let jobs: ProviderJob[] = [];

          try {
            attemptedRequests += 1;
            jobs = await fetchProviderJobs({ provider, query, location });
            successfulRequests += 1;
          } catch (error) {
            console.warn(
              `[Top 30 Provider Search] Skipping failed query for ${company} / ${keyword} / ${location}: ${
                error instanceof Error ? error.message : "Unknown provider error"
              }`
            );
            continue;
          }

          const officialJobs = jobs.filter((job) => hasOfficialApplyLink(job, company));

          for (const job of officialJobs) {
            const title = job.title;
            const companyName = job.company_name ?? job.company ?? company;
            const key = `${companyName}:${title}:${job.location}`;
            const officialUrl = sourceUrl(job, company);

            if (
              !title ||
              !officialUrl ||
              !jobDetailUrl(officialUrl) ||
              seen.has(key) ||
              !companyNameLooksRight(companyName, company)
            ) {
              continue;
            }

            seen.add(key);
            output.push({
              externalId: `provider:${job.job_id ?? job.id ?? key}`,
              sourceUrl: officialUrl,
              title,
              company: companyName,
              location: job.location,
              description: `${job.description ?? job.snippet ?? ""} ${job.detected_extensions?.work_from_home ? "Remote work available." : ""}`,
              rawPayload: {
                provider,
                requestedCompany: company,
                keyword,
                location,
                linkQuality: "official",
                ...job
              }
            });
          }
        }
      }

      if (output.length > companyOutputStart || organicFallbackQueriesPerCompany <= 0) {
        continue;
      }

      const fallbackQueries = queries.slice(0, organicFallbackQueriesPerCompany);
      const fallbackLocations = locations.slice(0, 1);
      const fallbackSites = preferredSearchSites(company);

      for (const keyword of fallbackQueries) {
        for (const location of fallbackLocations) {
          for (const site of fallbackSites) {
            const query = organicQueryFor(company, keyword, location, site);
            let results: OrganicSearchResult[] = [];

            try {
              attemptedRequests += 1;
              results = await fetchProviderOrganicResults({ provider, query });
              successfulRequests += 1;
            } catch (error) {
              console.warn(
                `[Top 30 Provider Search] Skipping official web fallback for ${company} / ${keyword} / ${site}: ${
                  error instanceof Error ? error.message : "Unknown provider error"
                }`
              );
              continue;
            }

            for (const result of results) {
              const url = result.link;
              const key = `${company}:${result.title}:${url}`;

              if (!url || seen.has(key) || !isOfficialCareerUrl(url, company) || !jobDetailUrl(url)) {
                continue;
              }

              seen.add(key);
              output.push({
                externalId: `provider-web:${key}`,
                sourceUrl: url,
                title: cleanTitle(result.title, company, keyword),
                company,
                location,
                description: `${result.title ?? ""}. ${result.snippet ?? ""}. Official ${company} career result for ${keyword} in ${location}.`,
                rawPayload: {
                  provider,
                  requestedCompany: company,
                  keyword,
                  location,
                  site,
                  query,
                  linkQuality: "official_web_search",
                  ...result
                }
              });
            }
          }
        }
      }
    }

    if (attemptedRequests > 0 && successfulRequests === 0) {
      throw new Error("Provider search failed for every request. Check API quota, rate limits, or provider key configuration.");
    }

    return output.slice(0, Number(source.config.maxJobs ?? 500));
  }
};
