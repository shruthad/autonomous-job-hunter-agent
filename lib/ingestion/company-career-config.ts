export const defaultCareerQueries = [
  "machine learning",
  "data scientist",
  "generative ai",
  "llm",
  "nlp",
  "spark"
];

export const defaultCareerLocations = ["Bangalore", "India", "Remote"];

export function configList(value: unknown, fallback: string[]) {
  if (Array.isArray(value)) {
    const items = value.map((item) => String(item).trim()).filter(Boolean);
    return items.length ? items : fallback;
  }

  if (typeof value === "string") {
    const items = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    return items.length ? items : fallback;
  }

  return fallback;
}

export function configTerms(value: unknown) {
  return configList(value, []);
}

export function careerRelevancePattern(extraTerms: string[] = [], options: { includeDefaults?: boolean } = {}) {
  const defaultTerms = [
    "ai",
    "artificial intelligence",
    "ml",
    "machine learning",
    "data scientist",
    "data science",
    "nlp",
    "llm",
    "language model",
    "generative",
    "genai",
    "spark",
    "pyspark",
    "big data",
    "analytics engineer",
  ];
  const terms = [...(options.includeDefaults === false ? [] : defaultTerms), ...extraTerms];

  return new RegExp(
    (terms.length ? terms : defaultTerms)
      .map((term) => {
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return term.length <= 2 ? `\\b${escaped}\\b` : escaped;
      })
      .join("|"),
    "i"
  );
}
