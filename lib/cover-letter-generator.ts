function parseList(value: string | null | undefined) {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function generateCoverLetter({
  candidateName,
  company,
  role,
  jobSummary,
  fitExplanation,
  skills,
  resumeLabel,
  tone,
  length
}: {
  candidateName: string;
  company: string;
  role: string;
  jobSummary: string | null;
  fitExplanation: string | null;
  skills: string;
  resumeLabel: string | null;
  tone: string;
  length: string;
}) {
  const topSkills = parseList(skills).slice(0, 5);
  const skillPhrase = topSkills.length > 0 ? topSkills.join(", ") : "machine learning, data, and AI product work";
  const toneLine =
    tone === "concise"
      ? "I value direct, useful communication and measurable delivery."
      : tone === "warm"
        ? "I am especially drawn to teams that pair technical ambition with thoughtful collaboration."
        : "I bring a practical, product-minded approach to building reliable AI systems.";
  const extraParagraph =
    length === "detailed"
      ? `\n\nIn recent work, I have focused on translating ambiguous AI product goals into evaluation workflows, data-backed decisions, and production-ready systems. I would bring that same operating style to ${company}: clarify success criteria, build the right technical loop, and communicate progress in a way that helps product and engineering teams move together.`
      : "";

  return `Dear ${company} Hiring Team,

I am excited to apply for the ${role} role. My background aligns strongly with the work described in this opportunity, especially around ${skillPhrase}. ${jobSummary ?? "The role appears closely aligned with applied AI systems, practical execution, and cross-functional collaboration."}

${fitExplanation ?? "I see a strong fit between my experience and the role's needs."} Using my ${resumeLabel ?? "current resume"} as the base, I would emphasize hands-on ownership, clear technical judgment, and measurable outcomes. ${toneLine}${extraParagraph}

Thank you for your time and consideration. I would welcome the chance to discuss how my experience can help ${company} build useful, reliable AI products.

Sincerely,
${candidateName}`;
}
