import { includesSkill, targetSkills } from "@/lib/jd-analyzer";
import { cosineSimilarity, embedTextLocally } from "@/lib/intelligence/local-embeddings";
import type { NormalizedJob } from "@/lib/intelligence/job-normalizer";
import { extractResumeRecommendationTags } from "@/lib/resume-extractor";

export type SemanticMatchResult = {
  semanticMatchScore: number;
  skillMatchPct: number;
  experienceMatchPct: number;
  domainMatchPct: number;
  missingSkills: string[];
  strongestSections: string[];
  weakAreas: string[];
};

const transferablePairs: Record<string, string[]> = {
  Spark: ["pyspark", "databricks", "big data"],
  PySpark: ["spark", "databricks"],
  RAG: ["retrieval", "semantic search", "vector search"],
  LLM: ["generative ai", "openai", "gemini", "prompting"],
  NLP: ["transformers", "bert", "text classification"],
  Embeddings: ["semantic search", "vector search", "similarity"]
};

function pct(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function hasTransferableSkill(resume: string, skill: string) {
  if (includesSkill(resume, skill)) {
    return true;
  }
  return (transferablePairs[skill] ?? []).some((signal) => resume.includes(signal));
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function includesTag(text: string, tag: string) {
  const normalizedTag = tag.toLowerCase().replace(/\s+/g, " ").trim();

  if (!normalizedTag) {
    return false;
  }

  if (targetSkills.includes(tag)) {
    return includesSkill(text, tag);
  }

  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(normalizedTag)}([^a-z0-9]|$)`, "i").test(text);
}

export function analyzeSemanticJobMatch(job: NormalizedJob, resumeText: string | null | undefined): SemanticMatchResult {
  const resume = (resumeText ?? "").toLowerCase();
  const jobText = `${job.title} ${job.description}`.toLowerCase();
  const resumeTags = extractResumeRecommendationTags(resumeText ?? "");
  const requiredSkills = Array.from(
    new Set([...job.detectedSkills, ...targetSkills.filter((skill) => includesSkill(jobText, skill))])
  );
  const matchedResumeTags = resumeTags.filter((tag) => includesTag(jobText, tag));
  const transferableMatches = requiredSkills.filter((skill) => hasTransferableSkill(resume, skill));
  const matchedRecommendationSignals = Array.from(new Set([...matchedResumeTags, ...transferableMatches]));
  const missingSkills = requiredSkills.filter((skill) => !resumeTags.includes(skill)).slice(0, 10);
  const skillMatchPct = resumeTags.length ? pct((matchedRecommendationSignals.length / resumeTags.length) * 100) : 0;

  const requiredSkillCoveragePct = requiredSkills.length
    ? pct((requiredSkills.filter((skill) => resumeTags.includes(skill)).length / requiredSkills.length) * 100)
    : skillMatchPct;
  const domainMatchPct = requiredSkillCoveragePct;

  const similarity = resume ? cosineSimilarity(embedTextLocally(resume), embedTextLocally(jobText)) : 0.15;
  const experienceSignals = ["production", "deployed", "owned", "led", "built", "optimized", "evaluation", "pipeline"];
  const experienceHits = experienceSignals.filter((signal) => resume.includes(signal) && jobText.includes(signal));
  const experienceMatchPct = matchedRecommendationSignals.length ? pct(similarity * 55 + experienceHits.length * 6 + matchedRecommendationSignals.length * 3) : 0;
  const semanticMatchScore = matchedRecommendationSignals.length
    ? pct(skillMatchPct * 0.65 + experienceMatchPct * 0.25 + requiredSkillCoveragePct * 0.1)
    : 0;

  const strongestSections = [
    ...matchedRecommendationSignals.slice(0, 5).map((skill) => `${skill} resume tag match`)
  ].slice(0, 5);

  const weakAreas = [
    ...missingSkills.slice(0, 4),
    ...(matchedRecommendationSignals.length === 0 ? ["No overlap with extracted resume tags"] : [])
  ].slice(0, 6);

  return {
    semanticMatchScore,
    skillMatchPct,
    experienceMatchPct,
    domainMatchPct,
    missingSkills,
    strongestSections: strongestSections.length ? strongestSections : ["No extracted resume tag overlap"],
    weakAreas: weakAreas.length ? weakAreas : ["No major semantic gaps found"]
  };
}
