export const targetSkills = [
  "Python",
  "Java",
  "JavaScript",
  "TypeScript",
  "SQL",
  "React",
  "Spring Boot",
  "REST APIs",
  "Microservices",
  "NLP",
  "LLM",
  "Generative AI",
  "RAG",
  "Vector search",
  "Embeddings",
  "Transformers",
  "Machine learning",
  "Data science",
  "Spark",
  "Big data",
  "Feature store",
  "Evaluation",
  "Experimentation",
  "Kubernetes",
  "Cloud",
  "MLOps",
  "Prompt engineering"
];

export const keywordAliases: Record<string, string[]> = {
  LLM: ["large language model", "llms", "language model"],
  RAG: ["retrieval augmented generation", "retrieval-augmented generation"],
  "Vector search": ["vector database", "semantic search", "vector db"],
  "Generative AI": ["genai", "generative ai"],
  "Big data": ["big data", "distributed data"],
  Evaluation: ["eval", "evaluations", "model evaluation"],
  "Feature store": ["feature stores", "feature platform"],
  Cloud: ["aws", "gcp", "azure", "cloud"],
  MLOps: ["mlops", "model deployment", "model monitoring"],
  Java: ["core java"],
  JavaScript: ["javascript", "node.js", "nodejs"],
  TypeScript: ["typescript"],
  React: ["react.js", "reactjs"],
  "Spring Boot": ["springboot", "spring framework"],
  "REST APIs": ["rest api", "restful api", "restful apis"],
  Microservices: ["microservice", "microservices architecture"]
};

export type JobAnalysis = {
  summary: string;
  skills: string[];
  atsKeywords: string[];
  fitScore: number;
  fitScoreExplanation: string;
  recommendation: "Apply" | "Skip";
  missingSignals: string[];
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function includesPhrase(text: string, phrase: string) {
  const normalizedPhrase = phrase.toLowerCase().trim();

  if (!normalizedPhrase) {
    return false;
  }

  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(normalizedPhrase)}([^a-z0-9]|$)`, "i").test(text);
}

export function includesSkill(text: string, skill: string) {
  const normalizedSkill = skill.toLowerCase();
  const aliases = keywordAliases[skill] ?? [];
  return includesPhrase(text, normalizedSkill) || aliases.some((alias) => includesPhrase(text, alias));
}

function summarize(description: string) {
  const cleaned = description.replace(/\s+/g, " ").trim();
  const sentences = cleaned.match(/[^.!?]+[.!?]+/g) ?? [cleaned];
  return sentences.slice(0, 2).join(" ").slice(0, 280);
}

export function extractAtsKeywords(description: string, skills: string[]) {
  const normalized = description.toLowerCase();
  const roleKeywords = [
    "model evaluation",
    "retrieval augmented generation",
    "semantic search",
    "production ml",
    "data pipelines",
    "experimentation",
    "prompt evaluation",
    "model deployment",
    "feature engineering",
    "stakeholder collaboration"
  ];

  return Array.from(
    new Set([
      ...skills,
      ...roleKeywords.filter((keyword) => normalized.includes(keyword))
    ])
  ).slice(0, 12);
}

export function analyzeJobDescription(description: string): JobAnalysis {
  const normalized = description.toLowerCase();
  const skills = targetSkills.filter((skill) => includesSkill(normalized, skill));
  const atsKeywords = extractAtsKeywords(description, skills);
  const missingSignals = targetSkills
    .filter((skill) => !skills.includes(skill))
    .filter((skill) => ["LLM", "NLP", "Python", "SQL", "Evaluation", "RAG", "Spark"].includes(skill))
    .slice(0, 5);

  const coreHits = ["Python", "SQL", "NLP", "LLM", "Generative AI", "RAG", "Spark"].filter((skill) =>
    skills.includes(skill)
  ).length;
  const score = Math.min(98, Math.max(35, 45 + skills.length * 4 + coreHits * 5));
  const recommendation = score >= 72 ? "Apply" : "Skip";
  const topSkills = skills.slice(0, 5).join(", ") || "general AI/data responsibilities";

  return {
    summary: summarize(description),
    skills,
    atsKeywords,
    fitScore: score,
    fitScoreExplanation:
      recommendation === "Apply"
        ? `Strong MVP match on ${topSkills}. Tailor the resume toward the highest-frequency role language before applying.`
        : `Lower MVP match: the JD does not strongly signal enough NLP, LLM, data science, or big data alignment. Missing signals include ${missingSignals.join(", ") || "target-role keywords"}.`,
    recommendation,
    missingSignals
  };
}
