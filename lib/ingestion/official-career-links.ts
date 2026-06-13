import { topCompanyCareerRegistry } from "@/lib/ingestion/company-registry";

export const lowTrustJobDomains = [
  "jooble.org",
  "jobaaj.com",
  "jobrapido.com",
  "shine.com",
  "simplyhired.co.in",
  "foundit.in",
  "karkidi.com",
  "hirocareers.com",
  "glassdoor.co.in",
  "indeed.com",
  "instahyre.com",
  "naukri.com",
  "linkedin.com"
];

const officialDomainAliases: Record<string, string[]> = {
  Adobe: ["adobe.com", "adobe.wd5.myworkdayjobs.com"],
  Apple: ["apple.com", "jobs.apple.com"],
  Airbnb: ["airbnb.com", "careers.airbnb.com", "boards.greenhouse.io"],
  Amazon: ["amazon.jobs"],
  Anthropic: ["anthropic.com", "boards.greenhouse.io"],
  Atlassian: ["atlassian.com"],
  Automattic: ["automattic.com", "boards.greenhouse.io"],
  Buffer: ["buffer.com", "jobs.ashbyhq.com"],
  Canva: ["canva.com", "jobs.smartrecruiters.com"],
  Cisco: ["cisco.com", "jobs.cisco.com"],
  Cohere: ["cohere.com", "jobs.lever.co"],
  Confluent: ["confluent.io", "boards.greenhouse.io"],
  Databricks: ["databricks.com", "boards.greenhouse.io"],
  "dbt Labs": ["getdbt.com", "boards.greenhouse.io"],
  Disney: ["disneycareers.com", "disney.wd5.myworkdayjobs.com"],
  Flipkart: ["flipkartcareers.com", "flipkart.com"],
  GitLab: ["gitlab.com", "about.gitlab.com", "boards.greenhouse.io"],
  Google: ["google.com"],
  "Goldman Sachs": ["goldmansachs.com"],
  "Hugging Face": ["huggingface.co", "apply.workable.com"],
  Intuit: ["intuit.com"],
  "JPMorgan Chase": ["jpmorgan.com", "jpmorganchase.com", "careers.jpmorgan.com", "jpmc.fa.oraclecloud.com"],
  "London Stock Exchange Group": ["lseg.com"],
  Meta: ["metacareers.com", "meta.com"],
  Microsoft: ["microsoft.com", "careers.microsoft.com"],
  "Mistral AI": ["mistral.ai", "jobs.ashbyhq.com"],
  "Morgan Stanley": ["morganstanley.com"],
  Netflix: ["netflix.net", "netflix.com"],
  NVIDIA: ["nvidia.com", "nvidia.wd5.myworkdayjobs.com"],
  OpenAI: ["openai.com", "jobs.ashbyhq.com"],
  Oracle: ["oracle.com"],
  "Palo Alto Networks": ["paloaltonetworks.com", "jobs.paloaltonetworks.com"],
  Perplexity: ["perplexity.ai", "jobs.ashbyhq.com"],
  Razorpay: ["razorpay.com", "boards.greenhouse.io"],
  Runway: ["runwayml.com", "boards.greenhouse.io"],
  Salesforce: ["salesforce.com", "salesforce.wd12.myworkdayjobs.com"],
  "Scale AI": ["scale.com", "jobs.lever.co"],
  Shopify: ["shopify.com", "jobs.smartrecruiters.com"],
  Snowflake: ["snowflake.com", "careers.snowflake.com", "boards.greenhouse.io"],
  Spotify: ["spotify.com", "lifeatspotify.com", "jobs.smartrecruiters.com"],
  Stripe: ["stripe.com", "boards.greenhouse.io"],
  Target: ["target.com", "corporate.target.com", "target.wd5.myworkdayjobs.com"],
  Turing: ["turing.com", "boards.greenhouse.io"],
  Uber: ["uber.com"],
  Visa: ["visa.com", "corporate.visa.com", "visa.wd5.myworkdayjobs.com"],
  Walmart: ["walmart.com", "careers.walmart.com", "walmart.wd5.myworkdayjobs.com"],
  "Walmart Global Tech": ["walmart.com", "careers.walmart.com", "walmart.wd5.myworkdayjobs.com"],
  "Weights & Biases": ["wandb.ai", "weightsandbiases.com", "boards.greenhouse.io"],
  Zapier: ["zapier.com", "boards.greenhouse.io"]
};

function normalizeCompany(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function hostname(value: string | undefined | null) {
  if (!value) {
    return null;
  }

  try {
    return new URL(value).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

export function canonicalCompanyFor(value: string) {
  const normalized = normalizeCompany(value);

  return topCompanyCareerRegistry.find((entry) => {
    const canonical = normalizeCompany(entry.company);
    return normalized === canonical || normalized.includes(canonical) || canonical.includes(normalized);
  });
}

export function careerUrlFor(company: string) {
  return canonicalCompanyFor(company)?.careerUrl;
}

export function isDomainMatch(host: string | null, domains: string[]) {
  if (!host) {
    return false;
  }

  return domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

export function officialDomainsFor(company: string) {
  const canonicalCompany = canonicalCompanyFor(company)?.company ?? company;
  const careerHost = hostname(careerUrlFor(canonicalCompany));

  return [...(officialDomainAliases[canonicalCompany] ?? []), careerHost].filter((domain): domain is string => Boolean(domain));
}

export function isOfficialCareerUrl(url: string | undefined | null, company: string) {
  return isDomainMatch(hostname(url), officialDomainsFor(company));
}

export function isLowTrustUrl(url: string | undefined | null) {
  return isDomainMatch(hostname(url), lowTrustJobDomains);
}
