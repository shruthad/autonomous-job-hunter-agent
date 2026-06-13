import {
  registryAshbyBoards,
  registryGreenhouseBoards,
  registryLeverCompanies,
  registryProviderSearchCompanies,
  registrySmartRecruitersCompanies,
  registryWorkdayCompanies
} from "@/lib/ingestion/company-registry";

export const defaultJobSources = [
  {
    name: "RemoteOK",
    type: "REMOTEOK",
    baseUrl: "https://remoteok.com/api",
    enabled: true,
    config: {}
  },
  {
    name: "Greenhouse Boards",
    type: "GREENHOUSE",
    baseUrl: "https://boards-api.greenhouse.io",
    enabled: true,
    config: {
      boards: registryGreenhouseBoards,
      maxJobs: 180
    }
  },
  {
    name: "Lever Companies",
    type: "LEVER",
    baseUrl: "https://api.lever.co",
    enabled: true,
    config: {
      companies: registryLeverCompanies,
      maxJobs: 140
    }
  },
  {
    name: "Ashby Boards",
    type: "ASHBY",
    baseUrl: "https://api.ashbyhq.com",
    enabled: true,
    config: {
      boards: registryAshbyBoards,
      maxJobs: 120
    }
  },
  {
    name: "SmartRecruiters Companies",
    type: "SMARTRECRUITERS",
    baseUrl: "https://api.smartrecruiters.com",
    enabled: true,
    config: {
      companies: registrySmartRecruitersCompanies,
      limit: 100,
      maxJobs: 120
    }
  },
  {
    name: "Top 30 Provider Search",
    type: "JOB_SEARCH_PROVIDER",
    baseUrl: "https://serpapi.com/search",
    enabled: true,
    config: {
      provider: "serpapi",
      companies: registryProviderSearchCompanies,
      queries: ["machine learning", "data scientist", "generative ai", "llm"],
      locations: ["Bangalore", "India", "Remote"],
      maxCompanies: 60,
      queriesPerCompany: 2,
      locationsPerQuery: 2,
      organicFallbackQueriesPerCompany: 2,
      maxJobs: 500,
      note: "Optional provider-backed path for custom portals. Keeps only exact job-detail results from official company career domains or official ATS hosts."
    }
  },
  {
    name: "Workday Companies",
    type: "WORKDAY",
    baseUrl: "https://*.myworkdayjobs.com",
    enabled: true,
    config: {
      companies: registryWorkdayCompanies,
      queries: ["machine learning", "data scientist", "generative ai", "llm", "spark"],
      listLimit: 5,
      maxJobs: 120
    }
  },
  {
    name: "Amazon Careers",
    type: "AMAZON_JOBS",
    baseUrl: "https://www.amazon.jobs",
    enabled: true,
    config: {
      queries: ["machine learning", "data scientist", "generative ai", "llm", "nlp", "spark"],
      locations: ["Bangalore", "India", "Remote"],
      resultLimit: 12,
      maxJobs: 80
    }
  },
  {
    name: "Atlassian Careers",
    type: "ATLASSIAN_CAREERS",
    baseUrl: "https://www.atlassian.com/company/careers/all-jobs",
    enabled: true,
    config: {
      queries: ["machine learning", "data scientist", "generative ai", "llm", "nlp", "spark"],
      maxJobs: 60
    }
  },
  {
    name: "LinkedIn Jobs",
    type: "LINKEDIN_POLICY_HOLD",
    baseUrl: "https://www.linkedin.com/jobs",
    enabled: false,
    config: {
      note: "Direct LinkedIn scraping is disabled. Add compliant API/RSS/provider integration before enabling."
    }
  },
  {
    name: "Wellfound",
    type: "STRUCTURED_SOURCE_TODO",
    enabled: false,
    config: {
      note: "Placeholder for compliant API or structured public endpoint."
    }
  },
  {
    name: "YC Jobs",
    type: "STRUCTURED_SOURCE_TODO",
    enabled: false,
    config: {
      note: "Placeholder for YC Work at a Startup ingestion."
    }
  },
  {
    name: "Himalayas",
    type: "STRUCTURED_SOURCE_TODO",
    enabled: false,
    config: {
      note: "Placeholder for public endpoint/RSS integration."
    }
  },
  {
    name: "Instahyre",
    type: "STRUCTURED_SOURCE_TODO",
    enabled: false,
    config: {
      note: "Placeholder for compliant structured ingestion."
    }
  },
  {
    name: "Naukri",
    type: "STRUCTURED_SOURCE_TODO",
    enabled: false,
    config: {
      note: "Do not scrape directly in MVP. Prefer export/import, saved-search email parsing, or approved provider integration."
    }
  },
  {
    name: "Cutshort",
    type: "STRUCTURED_SOURCE_TODO",
    enabled: false,
    config: {
      note: "Placeholder for compliant structured ingestion."
    }
  }
];
