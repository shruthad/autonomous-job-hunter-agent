import type { NormalizedJob } from "@/lib/intelligence/job-normalizer";

export type AuthenticityResult = {
  authenticityScore: number;
  fakeProbability: number;
  trustLevel: "Highly Trusted" | "Likely Real" | "Suspicious" | "Likely Fake";
  explanation: string;
};

const trustedSources = new Set(["RemoteOK", "Greenhouse", "Lever", "YC Jobs"]);
const vagueTerms = ["rockstar", "ninja", "guru", "unlimited earning", "immediate joining only"];
const spamSignals = ["whatsapp", "telegram", "registration fee", "training fee", "pay to apply"];
const unrealisticSignals = ["10+ years", "15+ years", "expert in everything", "all technologies", "freshers with 8 years"];
const staffingSignals = ["client location", "payroll company", "multiple openings", "c2h", "contract to hire"];

function countSignals(text: string, signals: string[]) {
  return signals.filter((signal) => text.includes(signal)).length;
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function trustLevel(score: number): AuthenticityResult["trustLevel"] {
  if (score >= 86) {
    return "Highly Trusted";
  }
  if (score >= 66) {
    return "Likely Real";
  }
  if (score >= 41) {
    return "Suspicious";
  }
  return "Likely Fake";
}

export function scoreJobAuthenticity({
  job,
  sourceName,
  isDuplicate,
  repostCount,
  freshnessScore
}: {
  job: NormalizedJob;
  sourceName: string;
  isDuplicate: boolean;
  repostCount: number;
  freshnessScore: number;
}): AuthenticityResult {
  const text = `${job.title} ${job.company} ${job.location ?? ""} ${job.description}`.toLowerCase();
  let score = trustedSources.has(sourceName) ? 82 : 72;
  const reasons: string[] = [];

  if (trustedSources.has(sourceName)) {
    reasons.push(`${sourceName} is treated as a higher-trust structured source.`);
  }

  if (job.description.length >= 900) {
    score += 8;
    reasons.push("Description has enough role detail to look credible.");
  } else if (job.description.length < 280) {
    score -= 16;
    reasons.push("Description is very short or vague.");
  }

  if (job.sourceUrl) {
    score += 5;
  } else {
    score -= 10;
    reasons.push("No source URL is available.");
  }

  const spamCount = countSignals(text, spamSignals);
  const vagueCount = countSignals(text, vagueTerms);
  const unrealisticCount = countSignals(text, unrealisticSignals);
  const staffingCount = countSignals(text, staffingSignals);

  if (spamCount) {
    score -= spamCount * 24;
    reasons.push("Contains spam-like application signals.");
  }
  if (vagueCount) {
    score -= vagueCount * 9;
    reasons.push("Uses vague hiring language.");
  }
  if (unrealisticCount) {
    score -= unrealisticCount * 10;
    reasons.push("Includes unrealistic requirement patterns.");
  }
  if (staffingCount) {
    score -= staffingCount * 6;
    reasons.push("Shows staffing or contract aggregation signals.");
  }

  if (isDuplicate) {
    score -= 18;
    reasons.push("Looks like a duplicate of an existing ingested job.");
  }
  if (repostCount >= 3) {
    score -= Math.min(18, repostCount * 3);
    reasons.push("Repeated reposting lowers confidence.");
  }
  if (freshnessScore < 55) {
    score -= 12;
    reasons.push("The job is stale compared with fresher postings.");
  }

  const authenticityScore = clampScore(score);
  const fakeProbability = clampScore(100 - authenticityScore);

  return {
    authenticityScore,
    fakeProbability,
    trustLevel: trustLevel(authenticityScore),
    explanation: reasons.slice(0, 3).join(" ") || "No major authenticity risks detected."
  };
}
