const categoryTemplates: Record<string, Array<{ question: string; answer: string }>> = {
  TECHNICAL: [
    {
      question: "Walk me through a production ML system you owned end to end. What broke, and how did you make it reliable?",
      answer:
        "Structure the answer around context, architecture, failure mode, debugging process, and measurable reliability improvement."
    },
    {
      question: "How would you design an evaluation loop for an AI product before launch?",
      answer:
        "Define success metrics, build a representative eval set, add automated regression checks, review edge cases, and connect results to launch criteria."
    }
  ],
  BEHAVIORAL: [
    {
      question: "Tell me about a time you influenced a product or engineering decision with data.",
      answer:
        "Use STAR: describe the decision, data you gathered, tradeoffs, recommendation, and the resulting impact."
    },
    {
      question: "Describe a time you handled ambiguity in a high-priority AI project.",
      answer:
        "Explain how you clarified goals, identified risks, created a small measurable plan, and kept stakeholders aligned."
    }
  ],
  ML: [
    {
      question: "How do you diagnose model performance degradation after deployment?",
      answer:
        "Check data drift, label quality, metric definitions, serving changes, cohort performance, and recent pipeline or product changes."
    },
    {
      question: "What metrics would you use for an imbalanced classification model?",
      answer:
        "Discuss precision, recall, F1, PR-AUC, calibration, business cost tradeoffs, and threshold selection."
    }
  ],
  NLP: [
    {
      question: "How would you improve semantic search relevance for long-tail queries?",
      answer:
        "Analyze query cohorts, embedding quality, retrieval depth, reranking, feedback labels, and offline-online metric alignment."
    },
    {
      question: "When would you fine-tune a transformer instead of using prompting or retrieval?",
      answer:
        "Fine-tune when behavior must be learned consistently from examples and retrieval/prompting cannot reliably solve the task."
    }
  ],
  LLM: [
    {
      question: "How would you evaluate hallucination risk in a RAG pipeline?",
      answer:
        "Measure retrieval relevance, answer faithfulness, citation grounding, abstention behavior, and regressions over representative eval sets."
    },
    {
      question: "How do you choose between model routing, prompt engineering, fine-tuning, and RAG?",
      answer:
        "Compare task complexity, latency, cost, data freshness, controllability, evaluation confidence, and maintenance burden."
    }
  ],
  SQL: [
    {
      question: "Write a query plan to measure weekly application conversion by status.",
      answer:
        "Group applications by week and status, compute counts, then divide by weekly totals using a window function."
    },
    {
      question: "How would you debug a sudden drop in an analytics metric?",
      answer:
        "Check metric definition, source freshness, joins, filters, cohort shifts, instrumentation changes, and upstream pipeline health."
    }
  ]
};

function parseList(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function generateInterviewQuestions({
  role,
  company,
  skills,
  categories,
  countPerCategory
}: {
  role: string;
  company: string;
  skills: string;
  categories: string[];
  countPerCategory: number;
}) {
  const skillList = parseList(skills).slice(0, 4);
  const skillContext = skillList.length ? ` Tie your answer to ${skillList.join(", ")} where relevant.` : "";

  return categories.flatMap((category) => {
    const templates = categoryTemplates[category] ?? categoryTemplates.TECHNICAL;
    return templates.slice(0, countPerCategory).map((template) => ({
      category,
      question: `${template.question} Context: ${role} at ${company}.${skillContext}`,
      sampleAnswer: template.answer
    }));
  });
}
