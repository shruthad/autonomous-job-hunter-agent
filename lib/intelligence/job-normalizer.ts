import crypto from "node:crypto";
import { classifyLocation } from "@/lib/intelligence/location-intelligence";
import { scoreRemoteEligibility } from "@/lib/intelligence/remote-eligibility";
import { targetSkills, includesSkill } from "@/lib/jd-analyzer";

export type RawJobInput = {
  externalId?: string;
  sourceUrl?: string;
  title?: string;
  company?: string;
  location?: string;
  salary?: string;
  description?: string;
  rawPayload: unknown;
};

export type NormalizedJob = {
  externalId?: string;
  sourceUrl?: string;
  contentHash: string;
  title: string;
  company: string;
  location: string | null;
  salary: string | null;
  description: string;
  detectedSkills: string[];
  locationCategory: string;
  remoteEligibilityScore: number;
  indiaEligible: boolean;
  remoteEligibilityExplanation: string;
  duplicateKey: string;
  rawPayload: string;
};

function normalizeText(value: string | null | undefined) {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function stripHtml(value: string | null | undefined) {
  return normalizeText((value ?? "").replace(/<[^>]*>/g, " "));
}

function makeHash(parts: Array<string | null | undefined>) {
  return crypto.createHash("sha256").update(parts.map((part) => normalizeText(part).toLowerCase()).join("|")).digest("hex");
}

export function normalizeJob(input: RawJobInput): NormalizedJob | null {
  const title = normalizeText(input.title);
  const company = normalizeText(input.company);
  const description = stripHtml(input.description);

  if (!title || !company || description.length < 40) {
    return null;
  }

  const location = normalizeText(input.location) || null;
  const salary = normalizeText(input.salary) || null;
  const locationCategory = classifyLocation(location, description);
  const remoteEligibility = scoreRemoteEligibility(location, description);
  const detectedSkills = targetSkills.filter((skill) => includesSkill(description.toLowerCase(), skill));
  const duplicateKey = makeHash([title, company, location]);
  const contentHash = makeHash([input.externalId, input.sourceUrl, title, company, location, description.slice(0, 500)]);

  return {
    externalId: input.externalId,
    sourceUrl: input.sourceUrl,
    contentHash,
    title,
    company,
    location,
    salary,
    description,
    detectedSkills,
    locationCategory,
    remoteEligibilityScore: remoteEligibility.score,
    indiaEligible: remoteEligibility.indiaEligible,
    remoteEligibilityExplanation: remoteEligibility.explanation,
    duplicateKey,
    rawPayload: JSON.stringify(input.rawPayload)
  };
}

export function freshnessScore(lastSeenAt: Date) {
  const ageHours = Math.max(0, Date.now() - lastSeenAt.getTime()) / 36e5;
  return Math.max(0, Math.min(100, Math.round(100 - ageHours / 2)));
}
