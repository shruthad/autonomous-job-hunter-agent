export type CompanyRegistryEntry = {
  company: string;
  category:
    | "Big Tech"
    | "AI Startup"
    | "Data Platform"
    | "Remote Startup"
    | "Product Company"
    | "Cybersecurity"
    | "Financial Services"
    | "Retail"
    | "Media";
  region: "Global" | "India" | "Remote-first";
  platform: "AMAZON_JOBS" | "GREENHOUSE" | "LEVER" | "ASHBY" | "SMARTRECRUITERS" | "WORKDAY" | "PROVIDER_SEARCH" | "CUSTOM_TODO";
  slug?: string;
  careerUrl?: string;
  workdayTenant?: string;
  workdayShard?: string;
  notes?: string;
};

export const topCompanyCareerRegistry: CompanyRegistryEntry[] = [
  { company: "Amazon", category: "Big Tech", region: "Global", platform: "AMAZON_JOBS", careerUrl: "https://www.amazon.jobs/" },
  { company: "OpenAI", category: "AI Startup", region: "Global", platform: "ASHBY", slug: "openai", careerUrl: "https://openai.com/careers/" },
  { company: "Anthropic", category: "AI Startup", region: "Global", platform: "GREENHOUSE", slug: "anthropic", careerUrl: "https://www.anthropic.com/careers" },
  { company: "Cohere", category: "AI Startup", region: "Global", platform: "LEVER", slug: "cohere", careerUrl: "https://cohere.com/careers" },
  { company: "Perplexity", category: "AI Startup", region: "Global", platform: "ASHBY", slug: "perplexity", careerUrl: "https://www.perplexity.ai/careers" },
  {
    company: "Hugging Face",
    category: "AI Startup",
    region: "Remote-first",
    platform: "CUSTOM_TODO",
    careerUrl: "https://huggingface.co/careers",
    notes: "Official careers page redirects to a Workable board; add a Workable adapter before automated ingestion."
  },
  { company: "Mistral AI", category: "AI Startup", region: "Global", platform: "ASHBY", slug: "mistral", careerUrl: "https://mistral.ai/careers" },
  { company: "Scale AI", category: "AI Startup", region: "Global", platform: "LEVER", slug: "scaleai", careerUrl: "https://www.scale.com/careers" },
  { company: "Runway", category: "AI Startup", region: "Global", platform: "GREENHOUSE", slug: "runwayml", careerUrl: "https://runwayml.com/careers/" },
  {
    company: "Weights & Biases",
    category: "AI Startup",
    region: "Global",
    platform: "GREENHOUSE",
    slug: "weightsandbiases",
    careerUrl: "https://wandb.ai/careers"
  },
  { company: "Databricks", category: "Data Platform", region: "Global", platform: "GREENHOUSE", slug: "databricks", careerUrl: "https://www.databricks.com/company/careers" },
  { company: "Snowflake", category: "Data Platform", region: "Global", platform: "GREENHOUSE", slug: "snowflake", careerUrl: "https://careers.snowflake.com/" },
  { company: "Confluent", category: "Data Platform", region: "Global", platform: "GREENHOUSE", slug: "confluent", careerUrl: "https://www.confluent.io/careers/" },
  { company: "dbt Labs", category: "Data Platform", region: "Remote-first", platform: "GREENHOUSE", slug: "dbtlabs", careerUrl: "https://www.getdbt.com/careers/" },
  { company: "Astronomer", category: "Data Platform", region: "Remote-first", platform: "GREENHOUSE", slug: "astronomer", careerUrl: "https://www.astronomer.io/careers/" },
  { company: "Airbnb", category: "Product Company", region: "Global", platform: "GREENHOUSE", slug: "airbnb", careerUrl: "https://careers.airbnb.com/" },
  { company: "Stripe", category: "Product Company", region: "Global", platform: "GREENHOUSE", slug: "stripe", careerUrl: "https://stripe.com/jobs" },
  {
    company: "Uber",
    category: "Product Company",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://www.uber.com/us/en/careers/list/",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Atlassian",
    category: "Product Company",
    region: "Global",
    platform: "CUSTOM_TODO",
    careerUrl: "https://www.atlassian.com/company/careers/all-jobs",
    notes: "Client-rendered careers page; lightweight adapter is best effort."
  },
  { company: "GitLab", category: "Remote Startup", region: "Remote-first", platform: "GREENHOUSE", slug: "gitlab", careerUrl: "https://about.gitlab.com/jobs/" },
  { company: "Zapier", category: "Remote Startup", region: "Remote-first", platform: "GREENHOUSE", slug: "zapier", careerUrl: "https://zapier.com/jobs" },
  {
    company: "Automattic",
    category: "Remote Startup",
    region: "Remote-first",
    platform: "GREENHOUSE",
    slug: "automatticcareers",
    careerUrl: "https://automattic.com/work-with-us/"
  },
  { company: "Buffer", category: "Remote Startup", region: "Remote-first", platform: "ASHBY", slug: "buffer", careerUrl: "https://buffer.com/journey" },
  { company: "Turing", category: "Remote Startup", region: "Remote-first", platform: "GREENHOUSE", slug: "turing", careerUrl: "https://www.turing.com/jobs" },
  { company: "Canva", category: "Product Company", region: "Global", platform: "SMARTRECRUITERS", slug: "Canva", careerUrl: "https://www.canva.com/careers/" },
  { company: "Spotify", category: "Product Company", region: "Global", platform: "SMARTRECRUITERS", slug: "Spotify", careerUrl: "https://www.lifeatspotify.com/jobs" },
  { company: "Shopify", category: "Product Company", region: "Remote-first", platform: "SMARTRECRUITERS", slug: "Shopify", careerUrl: "https://www.shopify.com/careers" },
  {
    company: "NVIDIA",
    category: "Big Tech",
    region: "Global",
    platform: "WORKDAY",
    slug: "NVIDIAExternalCareerSite",
    careerUrl: "https://www.nvidia.com/en-us/about-nvidia/careers/",
    workdayTenant: "nvidia",
    workdayShard: "wd5",
    notes: "Public Workday CXS endpoint verified."
  },
  {
    company: "Microsoft",
    category: "Big Tech",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://careers.microsoft.com/",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Google",
    category: "Big Tech",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://www.google.com/about/careers/applications/jobs/results/",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Palo Alto Networks",
    category: "Cybersecurity",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://jobs.paloaltonetworks.com/",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Cisco",
    category: "Big Tech",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://careers.cisco.com/global/en",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "JPMorgan Chase",
    category: "Financial Services",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://www.jpmorganchase.com/careers",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Target",
    category: "Retail",
    region: "Global",
    platform: "WORKDAY",
    slug: "targetcareers",
    careerUrl: "https://corporate.target.com/careers",
    workdayTenant: "target",
    workdayShard: "wd5",
    notes: "Public Workday CXS endpoint verified."
  },
  {
    company: "London Stock Exchange Group",
    category: "Financial Services",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://www.lseg.com/en/careers",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Visa",
    category: "Financial Services",
    region: "Global",
    platform: "WORKDAY",
    slug: "Visa",
    careerUrl: "https://corporate.visa.com/en/jobs/",
    workdayTenant: "visa",
    workdayShard: "wd5",
    notes: "Public Workday CXS endpoint verified."
  },
  {
    company: "Goldman Sachs",
    category: "Financial Services",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://www.goldmansachs.com/careers/",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Morgan Stanley",
    category: "Financial Services",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://www.morganstanley.com/careers/career-opportunities-search",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Disney",
    category: "Media",
    region: "Global",
    platform: "WORKDAY",
    slug: "disneycareer",
    careerUrl: "https://jobs.disneycareers.com/",
    workdayTenant: "disney",
    workdayShard: "wd5",
    notes: "Public Workday CXS endpoint verified."
  },
  {
    company: "Meta",
    category: "Big Tech",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://www.metacareers.com/jobs/",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Apple",
    category: "Big Tech",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://jobs.apple.com/",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Netflix",
    category: "Big Tech",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://explore.jobs.netflix.net/careers",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Adobe",
    category: "Big Tech",
    region: "Global",
    platform: "WORKDAY",
    slug: "external_experienced",
    careerUrl: "https://careers.adobe.com/",
    workdayTenant: "adobe",
    workdayShard: "wd5",
    notes: "Public Workday CXS endpoint verified."
  },
  {
    company: "Oracle",
    category: "Big Tech",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://www.oracle.com/careers/",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Salesforce",
    category: "Big Tech",
    region: "Global",
    platform: "WORKDAY",
    slug: "External_Career_Site",
    careerUrl: "https://www.salesforce.com/company/careers/",
    workdayTenant: "salesforce",
    workdayShard: "wd12",
    notes: "Public Workday CXS endpoint verified."
  },
  {
    company: "Intuit",
    category: "Product Company",
    region: "Global",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://www.intuit.com/careers/",
    notes: "Custom careers portal; use configured job-data provider."
  },
  {
    company: "Walmart Global Tech",
    category: "Product Company",
    region: "India",
    platform: "WORKDAY",
    slug: "WalmartExternal",
    careerUrl: "https://careers.walmart.com/us/en/home/careers-areas/technology",
    workdayTenant: "walmart",
    workdayShard: "wd5",
    notes: "Public Workday CXS endpoint verified."
  },
  {
    company: "Flipkart",
    category: "Product Company",
    region: "India",
    platform: "PROVIDER_SEARCH",
    careerUrl: "https://www.flipkartcareers.com/",
    notes: "Custom careers portal; use configured job-data provider."
  },
  { company: "Razorpay", category: "Product Company", region: "India", platform: "GREENHOUSE", slug: "razorpay", careerUrl: "https://razorpay.com/jobs/" }
];

export const registryGreenhouseBoards = topCompanyCareerRegistry
  .filter((entry) => entry.platform === "GREENHOUSE" && entry.slug)
  .map((entry) => entry.slug as string);

export const registryLeverCompanies = topCompanyCareerRegistry
  .filter((entry) => entry.platform === "LEVER" && entry.slug)
  .map((entry) => entry.slug as string);

export const registryAshbyBoards = topCompanyCareerRegistry
  .filter((entry) => entry.platform === "ASHBY" && entry.slug)
  .map((entry) => entry.slug as string);

export const registrySmartRecruitersCompanies = topCompanyCareerRegistry
  .filter((entry) => entry.platform === "SMARTRECRUITERS" && entry.slug)
  .map((entry) => entry.slug as string);

export const registryWorkdayCompanies = topCompanyCareerRegistry
  .filter((entry) => entry.platform === "WORKDAY" && entry.slug)
  .map((entry) => ({
    company: entry.company,
    tenant: entry.workdayTenant ?? entry.company.toLowerCase().replace(/[^a-z0-9]/g, ""),
    shard: entry.workdayShard ?? "wd5",
    site: entry.slug as string,
    careerUrl: entry.careerUrl
  }));

export const registryProviderSearchCompanies = topCompanyCareerRegistry
  .filter((entry) => entry.platform === "PROVIDER_SEARCH" || entry.platform === "CUSTOM_TODO")
  .map((entry) => entry.company);

export const top30CompanyNames = topCompanyCareerRegistry.slice(0, 30).map((entry) => entry.company);
