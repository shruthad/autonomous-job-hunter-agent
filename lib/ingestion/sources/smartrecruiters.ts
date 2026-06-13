import { careerRelevancePattern, configList, configTerms } from "@/lib/ingestion/company-career-config";
import { registrySmartRecruitersCompanies } from "@/lib/ingestion/company-registry";
import { fetchJsonWithRetry } from "@/lib/ingestion/http";
import type { JobSourceAdapter, SourceConfig } from "@/lib/ingestion/types";

type SmartRecruitersPosting = {
  id?: string;
  uuid?: string;
  name?: string;
  releasedDate?: string;
  location?: {
    city?: string;
    region?: string;
    country?: string;
    remote?: boolean;
  };
  ref?: string;
};

type SmartRecruitersListResponse = {
  content?: SmartRecruitersPosting[];
};

type SmartRecruitersDetail = SmartRecruitersPosting & {
  jobAd?: {
    sections?: {
      companyDescription?: { text?: string };
      jobDescription?: { text?: string };
      qualifications?: { text?: string };
      additionalInformation?: { text?: string };
    };
  };
};

function locationText(job: SmartRecruitersPosting) {
  return [job.location?.city, job.location?.region, job.location?.country, job.location?.remote ? "Remote" : null]
    .filter(Boolean)
    .join(", ");
}

function cleanHtml(value: string | undefined) {
  return (value ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export const smartRecruitersAdapter: JobSourceAdapter = {
  type: "SMARTRECRUITERS",
  async fetchJobs(source: SourceConfig) {
    const companies = configList(source.config.companies, registrySmartRecruitersCompanies);
    const relevant = careerRelevancePattern(configTerms(source.config.relevanceTerms), {
      includeDefaults: !source.config.resumeDriven
    });
    const output = [];

    for (const company of companies) {
      try {
        const listUrl = `https://api.smartrecruiters.com/v1/companies/${company}/postings?limit=${Number(source.config.limit ?? 100)}`;
        const list = await fetchJsonWithRetry<SmartRecruitersListResponse>(listUrl, { cacheMs: 30 * 60 * 1000 });

        for (const posting of list.content ?? []) {
          const id = posting.uuid ?? posting.id;
          const title = posting.name;

          if (!id || !title || !relevant.test(title)) {
            continue;
          }

          try {
            const detail = await fetchJsonWithRetry<SmartRecruitersDetail>(
              `https://api.smartrecruiters.com/v1/companies/${company}/postings/${id}`,
              { cacheMs: 30 * 60 * 1000 }
            );
            const sections = detail.jobAd?.sections;
            const description = [
              cleanHtml(sections?.companyDescription?.text),
              cleanHtml(sections?.jobDescription?.text),
              cleanHtml(sections?.qualifications?.text),
              cleanHtml(sections?.additionalInformation?.text)
            ].join(" ");

            output.push({
              externalId: `${company}:${id}`,
              sourceUrl: posting.ref ?? `https://jobs.smartrecruiters.com/${company}/${id}`,
              title,
              company,
              location: locationText(detail),
              description,
              rawPayload: { company, ...detail }
            });
          } catch {
            continue;
          }
        }
      } catch {
        continue;
      }
    }

    return output.slice(0, Number(source.config.maxJobs ?? 120));
  }
};
