import OpenAI from "openai";
import { extractAtsKeywords, includesSkill, keywordAliases, targetSkills } from "@/lib/jd-analyzer";

export type ExtractedResumeProfile = {
  extractedText: string;
  name?: string;
  email?: string;
  phone?: string;
  headline: string;
  targetRole?: string;
  skills: string[];
  keywords: string[];
  experienceSummary: string[];
  projects: string[];
  education: string[];
  extractionMode: "anthropic" | "openai" | "placeholder";
  extractionError?: string;
};

type ResumeExtractionInput =
  | {
      type: "text";
      text: string;
    }
  | {
      type: "pdf";
      pdfBase64: string;
      filename?: string;
    };

const resumeExtractionSystemPrompt =
  "Extract a structured resume profile for job matching. Return only a single valid JSON object, with no markdown, no prose, and no code fences. The JSON keys must be: extractedText, name, email, phone, headline, targetRole, skills, keywords, experienceSummary, projects, education. Keep extractedText cleaned but faithful. Do not infer skills, tools, degrees, companies, or roles that are not explicitly present in the resume text. For skills and keywords, only include items that have direct evidence in the resume.";

const explicitTechnologyTerms = [
  "LangChain",
  "LangGraph",
  "LlamaIndex",
  "Hugging Face",
  "Java",
  "JavaScript",
  "TypeScript",
  "Spring Boot",
  "Spring Framework",
  "REST APIs",
  "REST API",
  "React",
  "React.js",
  "Node.js",
  "Microservices",
  "TensorFlow",
  "PyTorch",
  "Scikit-learn",
  "Pandas",
  "NumPy",
  "FastAPI",
  "Django",
  "Flask",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Kafka",
  "Airflow",
  "Databricks",
  "Snowflake",
  "Docker",
  "Kubernetes",
  "AWS",
  "Azure",
  "GCP",
  "BigQuery",
  "Vertex AI",
  "SageMaker",
  "MLflow",
  "ChromaDB",
  "Pinecone",
  "Weaviate",
  "FAISS",
  "Elasticsearch",
  "PySpark",
  "Spark",
  "Hadoop",
  "Hive",
  "Tableau",
  "Power BI",
  "Git",
  "GitHub",
  "CI/CD"
];

function heuristicExtract(rawText: string): ExtractedResumeProfile {
  const text = cleanResumeText(rawText);
  const normalized = text.toLowerCase();
  const skills = extractEvidenceSkills(text, []);
  const keywords = extractAtsKeywords(text, skills).slice(0, 18);
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  const phone = text.match(/(?:\+?\d[\s-]?){8,14}/)?.[0];
  const sentences = text.split(/(?<=[.!?])\s+/).filter((sentence) => sentence.length > 40);

  return {
    extractedText: text,
    email,
    phone,
    headline: skills.length ? `${skills.slice(0, 4).join(", ")} candidate` : "AI/data candidate profile",
    targetRole: skills.some((skill) => ["LLM", "RAG", "NLP"].includes(skill)) ? "LLM / NLP Engineer" : "AI / Data Science Engineer",
    skills,
    keywords,
    experienceSummary: sentences.slice(0, 4),
    projects: sentences.filter((sentence) => /(project|built|developed|implemented|designed|led)/i.test(sentence)).slice(0, 4),
    education: sentences.filter((sentence) => /(degree|university|college|bachelor|master|phd)/i.test(sentence)).slice(0, 3),
    extractionMode: "placeholder"
  };
}

export async function extractResumeProfile(rawText: string): Promise<ExtractedResumeProfile> {
  return extractResumeProfileFromInput({ type: "text", text: rawText });
}

export async function extractResumeProfileFromPdf(pdfBase64: string, filename?: string): Promise<ExtractedResumeProfile> {
  return extractResumeProfileFromInput({ type: "pdf", pdfBase64, filename });
}

async function extractResumeProfileFromInput(input: ResumeExtractionInput): Promise<ExtractedResumeProfile> {
  const provider = (process.env.LLM_PROVIDER ?? "").toLowerCase();
  const shouldUseAnthropic = provider === "anthropic" || (!provider && Boolean(process.env.ANTHROPIC_API_KEY));
  const shouldUseOpenAI = provider === "openai" || (!provider && !process.env.ANTHROPIC_API_KEY && Boolean(process.env.OPENAI_API_KEY));

  if (shouldUseAnthropic && process.env.ANTHROPIC_API_KEY) {
    return extractWithAnthropic(input);
  }

  if (input.type === "pdf") {
    return {
      ...heuristicExtract(`PDF resume ${input.filename ?? "upload"} requires Claude PDF extraction. Add ANTHROPIC_API_KEY and set LLM_PROVIDER="anthropic".`),
      extractionError: "Claude PDF extraction is not configured."
    };
  }

  if (shouldUseOpenAI && process.env.OPENAI_API_KEY) {
    return extractWithOpenAI(input.text);
  }

  return heuristicExtract(input.text);
}

async function extractWithAnthropic(input: ResumeExtractionInput): Promise<ExtractedResumeProfile> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return heuristicExtract(input.type === "text" ? input.text : `PDF resume ${input.filename ?? "upload"}`);
  }

  const rawText =
    input.type === "text"
      ? input.text
      : `PDF resume ${input.filename ?? "upload"}. Claude should extract the actual resume text from the attached PDF.`;
  const userContent =
    input.type === "text"
      ? rawText.slice(0, 30000)
      : [
          {
            type: "document",
            source: {
              type: "base64",
              media_type: "application/pdf",
              data: input.pdfBase64
            }
          },
          {
            type: "text",
            text: "Extract this PDF resume into the requested JSON schema. Use only evidence visible in the PDF. The extractedText field should contain the cleaned resume text from the PDF."
          }
        ];

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: process.env.CLAUDE_MODEL ?? "claude-haiku-4-5-20251001",
      max_tokens: 1800,
      temperature: 0.1,
      system: resumeExtractionSystemPrompt,
      messages: [
        {
          role: "user",
          content: userContent
        }
      ]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    let message = `Claude API returned HTTP ${response.status}.`;
    try {
      const parsedError = JSON.parse(errorText) as { error?: { type?: string; message?: string } };
      message = `Claude API error: ${parsedError.error?.type ?? "unknown"}${parsedError.error?.message ? ` - ${parsedError.error.message}` : ""}`;
    } catch {
      // Keep the generic status message.
    }
    return { ...heuristicExtract(rawText), extractionError: message };
  }

  const data = (await response.json()) as { content?: Array<{ type?: string; text?: string }> };
  const text = data.content?.find((block) => block.type === "text" && block.text)?.text ?? "{}";
  let parsed: Partial<ExtractedResumeProfile>;
  try {
    parsed = parseJsonObject(text) as Partial<ExtractedResumeProfile>;
  } catch {
    return { ...heuristicExtract(rawText), extractionError: "Claude response was not valid JSON." };
  }

  return mergeExtractedProfile(rawText, parsed, "anthropic");
}

async function extractWithOpenAI(rawText: string): Promise<ExtractedResumeProfile> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return heuristicExtract(rawText);
  }

  const client = new OpenAI({ apiKey });
  const response = await client.chat.completions.create({
    model: process.env.OPENAI_RESUME_EXTRACTION_MODEL ?? "gpt-4o-mini",
    temperature: 0.1,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: resumeExtractionSystemPrompt
      },
      {
        role: "user",
        content: rawText.slice(0, 30000)
      }
    ]
  });

  const parsed = JSON.parse(response.choices[0]?.message.content ?? "{}") as Partial<ExtractedResumeProfile>;

  return mergeExtractedProfile(rawText, parsed, "openai");
}

function parseJsonObject(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fencedMatch?.[1] ?? text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);

    if (!candidate.trim()) {
      throw new Error("No JSON object found.");
    }

    return JSON.parse(candidate);
  }
}

function cleanResumeText(text: string) {
  return text
    .replace(/\u0000/g, " ")
    .replace(/[^\S\r\n]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function normalizeList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function uniqueList(items: string[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function hasDirectPhraseEvidence(normalizedText: string, item: string) {
  const normalizedItem = item.toLowerCase().replace(/\s+/g, " ").trim();

  if (!normalizedItem || normalizedItem.length < 2) {
    return false;
  }

  return normalizedText.includes(normalizedItem);
}

function canonicalSkillFor(item: string) {
  const normalizedItem = item.toLowerCase();

  return targetSkills.find((skill) => {
    const aliases = keywordAliases[skill] ?? [];
    return skill.toLowerCase() === normalizedItem || aliases.some((alias) => alias.toLowerCase() === normalizedItem);
  });
}

function extractEvidenceSkills(rawText: string, parsedSkills: unknown) {
  const text = cleanResumeText(rawText);
  const normalized = text.toLowerCase();
  const canonicalSkills = targetSkills.filter((skill) => includesSkill(normalized, skill));
  const explicitTerms = explicitTechnologyTerms
    .filter((term) => hasDirectPhraseEvidence(normalized, term))
    .map((term) => canonicalSkillFor(term) ?? term);
  const parsedEvidence = normalizeList(parsedSkills)
    .map((skill) => canonicalSkillFor(skill) ?? skill)
    .filter((skill) => targetSkills.includes(skill) || hasDirectPhraseEvidence(normalized, skill));

  return uniqueList([...canonicalSkills, ...explicitTerms, ...parsedEvidence]).slice(0, 20);
}

export function extractResumeRecommendationTags(rawText: string) {
  return extractEvidenceSkills(rawText, []);
}

function extractEvidenceKeywords(rawText: string, parsedKeywords: unknown, skills: string[]) {
  const text = cleanResumeText(rawText);
  const normalized = text.toLowerCase();
  const llmKeywords = normalizeList(parsedKeywords).filter((keyword) => hasDirectPhraseEvidence(normalized, keyword));
  const fallbackKeywords = extractAtsKeywords(text, skills);

  return uniqueList([...skills, ...llmKeywords, ...fallbackKeywords]).slice(0, 18);
}

function mergeExtractedProfile(
  rawText: string,
  parsed: Partial<ExtractedResumeProfile>,
  extractionMode: "anthropic" | "openai"
): ExtractedResumeProfile {
  const fallback = heuristicExtract(rawText);
  const extractedText = cleanResumeText(parsed.extractedText || rawText);
  const skills = extractEvidenceSkills(extractedText, parsed.skills);
  const keywords = extractEvidenceKeywords(extractedText, parsed.keywords, skills);

  return {
    extractedText: extractedText || fallback.extractedText,
    name: parsed.name,
    email: parsed.email || fallback.email,
    phone: parsed.phone || fallback.phone,
    headline: parsed.headline || fallback.headline,
    targetRole: parsed.targetRole || fallback.targetRole,
    skills: skills.length ? skills : fallback.skills,
    keywords: keywords.length ? keywords : fallback.keywords,
    experienceSummary: normalizeList(parsed.experienceSummary).length ? normalizeList(parsed.experienceSummary) : fallback.experienceSummary,
    projects: normalizeList(parsed.projects).length ? normalizeList(parsed.projects) : fallback.projects,
    education: normalizeList(parsed.education).length ? normalizeList(parsed.education) : fallback.education,
    extractionMode
  };
}
