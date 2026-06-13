import { configList, defaultCareerQueries, careerRelevancePattern, configTerms } from "@/lib/ingestion/company-career-config";
import { fetchTextWithRetry } from "@/lib/ingestion/http";
import type { JobSourceAdapter, SourceConfig } from "@/lib/ingestion/types";

type ExtractedJob = {
  id: string;
  title: string;
  url: string;
  location?: string;
  team?: string;
};

function decodeEntities(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function stripTags(value: string) {
  return decodeEntities(value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function absoluteUrl(url: string) {
  if (url.startsWith("http")) {
    return url;
  }
  return `https://www.atlassian.com${url.startsWith("/") ? url : `/${url}`}`;
}

function extractJobsFromHtml(html: string) {
  const jobs = new Map<string, ExtractedJob>();
  const linkPattern = /<a\b[^>]*href=["']([^"']*\/company\/careers\/details\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;

  while ((match = linkPattern.exec(html))) {
    const url = absoluteUrl(decodeEntities(match[1]));
    const title = stripTags(match[2]);

    if (title.length < 4 || title.length > 160) {
      continue;
    }

    const id = url.split("/").filter(Boolean).at(-1) ?? url;
    jobs.set(id, { id, title, url });
  }

  const jsonTitlePattern = /"title"\s*:\s*"([^"]+)"[\s\S]{0,800}?"url"\s*:\s*"([^"]*\/company\/careers\/details\/[^"]+)"/gi;

  while ((match = jsonTitlePattern.exec(html))) {
    const title = decodeEntities(match[1]);
    const url = absoluteUrl(match[2].replace(/\\u002F/g, "/"));
    const id = url.split("/").filter(Boolean).at(-1) ?? url;
    jobs.set(id, { id, title, url });
  }

  return Array.from(jobs.values());
}

export const atlassianCareersAdapter: JobSourceAdapter = {
  type: "ATLASSIAN_CAREERS",
  async fetchJobs(source: SourceConfig) {
    const queries = configList(source.config.queries, defaultCareerQueries);
    const relevant = careerRelevancePattern(configTerms(source.config.relevanceTerms), {
      includeDefaults: !source.config.resumeDriven
    });
    const jobs = new Map<string, ExtractedJob>();

    for (const query of queries) {
      const params = new URLSearchParams({
        search: query,
        team: "Engineering,AI and Machine Learning,Data,Security,Site Reliability Engineering"
      });
      const html = await fetchTextWithRetry(`https://www.atlassian.com/company/careers/all-jobs?${params.toString()}`, {
        cacheMs: 30 * 60 * 1000
      });

      for (const job of extractJobsFromHtml(html)) {
        if (relevant.test(job.title)) {
          jobs.set(job.id, job);
        }
      }
    }

    const selectedJobs = Array.from(jobs.values()).slice(0, Number(source.config.maxJobs ?? 60));
    const enrichedJobs = await Promise.all(
      selectedJobs.map(async (job) => {
        try {
          const detailHtml = await fetchTextWithRetry(job.url, { cacheMs: 30 * 60 * 1000 });
          const detailText = stripTags(detailHtml);
          return {
            ...job,
            description:
              detailText.length > 300
                ? detailText.slice(0, 7000)
                : `${job.title}. Atlassian career portal role matched by AI/data search query. Open the source job for the complete current job description.`
          };
        } catch {
          return {
            ...job,
            description: `${job.title}. Atlassian career portal role matched by AI/data search query. Open the source job for the complete current job description.`
          };
        }
      })
    );

    return enrichedJobs.map((job) => ({
        externalId: `atlassian:${job.id}`,
        sourceUrl: job.url,
        title: job.title,
        company: "Atlassian",
        location: job.location,
        description: job.description,
        rawPayload: job
      }));
  }
};
