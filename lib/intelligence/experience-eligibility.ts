export type ExperienceEligibility = {
  resumeYears: number | null;
  jobMinYears: number | null;
  jobMaxYears: number | null;
  eligible: boolean;
  explanation: string;
};

function numeric(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

const monthNumbers: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11
};

function yearsSince(monthName: string, yearValue: string) {
  const month = monthNumbers[monthName.toLowerCase()];
  const year = Number(yearValue);

  if (month === undefined || !Number.isFinite(year)) {
    return null;
  }

  const now = new Date();
  const months = (now.getFullYear() - year) * 12 + (now.getMonth() - month);

  if (months < 0 || months > 600) {
    return null;
  }

  return Math.max(0, Math.round((months / 12) * 10) / 10);
}

function extractCurrentRoleYears(text: string) {
  const sinceMatches = Array.from(
    text.matchAll(/(?:currently\s+working\s+as|working\s+as|current(?:ly)?|since)\s+.{0,80}?\bsince\s+([a-z]{3,9})\s+(20\d{2}|19\d{2})/gi),
    (match) => yearsSince(match[1], match[2])
  );
  const rangeMatches = Array.from(
    text.matchAll(/([a-z]{3,9})\s+(20\d{2}|19\d{2})\s*(?:-|to|–|—)\s*(?:present|current|now)/gi),
    (match) => yearsSince(match[1], match[2])
  );

  return [...sinceMatches, ...rangeMatches].filter((value): value is number => value !== null);
}

export function extractResumeExperienceYears(resumeText: string | null | undefined) {
  const text = (resumeText ?? "").toLowerCase();
  const patterns = [
    /(\d+(?:\.\d+)?)\+?\s*(?:years|yrs)\s+(?:of\s+)?(?:professional\s+)?experience/g,
    /experience\s+(?:of\s+)?(\d+(?:\.\d+)?)\+?\s*(?:years|yrs)/g,
    /(\d+(?:\.\d+)?)\+?\s*(?:years|yrs)\s+in\s+(?:data|software|machine|ml|ai|analytics|engineering)/g
  ];
  const years = patterns.flatMap((pattern) => Array.from(text.matchAll(pattern), (match) => numeric(match[1])).filter((value): value is number => value !== null));
  const dateYears = extractCurrentRoleYears(text);

  return [...years, ...dateYears].length ? Math.max(...years, ...dateYears) : null;
}

export function extractJobExperienceRange(jobText: string | null | undefined) {
  const text = (jobText ?? "").toLowerCase();
  const ranges = Array.from(text.matchAll(/(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)\+?\s*(?:years|yrs)/g), (match) => ({
    min: numeric(match[1]),
    max: numeric(match[2])
  })).filter((range): range is { min: number; max: number } => range.min !== null && range.max !== null);

  if (ranges.length) {
    return {
      min: Math.min(...ranges.map((range) => range.min)),
      max: Math.max(...ranges.map((range) => range.max))
    };
  }

  const minPatterns = [
    /(?:minimum|min\.?|at least|required|requires|need|needs|have)\s+(\d+(?:\.\d+)?)\+?\s*(?:years|yrs)/g,
    /(\d+(?:\.\d+)?)\+?\s*(?:years|yrs)\s+(?:of\s+)?(?:relevant\s+)?(?:professional\s+)?experience/g
  ];
  const mins = minPatterns.flatMap((pattern) => Array.from(text.matchAll(pattern), (match) => numeric(match[1])).filter((value): value is number => value !== null));

  const maxPatterns = [
    /(?:up to|maximum|max\.?)\s+(\d+(?:\.\d+)?)\+?\s*(?:years|yrs)/g,
    /(?:0|zero)\s*(?:-|to)\s*(\d+(?:\.\d+)?)\+?\s*(?:years|yrs)/g
  ];
  const maxes = maxPatterns.flatMap((pattern) => Array.from(text.matchAll(pattern), (match) => numeric(match[1])).filter((value): value is number => value !== null));

  return {
    min: mins.length ? Math.min(...mins) : null,
    max: maxes.length ? Math.max(...maxes) : null
  };
}

export function assessExperienceEligibility(
  resumeText: string | null | undefined,
  jobText: string | null | undefined,
  resumeYearsOverride?: number | null,
  bufferYears = 1
): ExperienceEligibility {
  const resumeYears = resumeYearsOverride ?? extractResumeExperienceYears(resumeText);
  const range = extractJobExperienceRange(jobText);

  if (resumeYears === null) {
    return {
      resumeYears,
      jobMinYears: range.min,
      jobMaxYears: range.max,
      eligible: true,
      explanation: "Resume years not detected; experience eligibility not restricted."
    };
  }

  if (range.min === null && range.max === null) {
    return {
      resumeYears,
      jobMinYears: range.min,
      jobMaxYears: range.max,
      eligible: true,
      explanation: `No explicit job experience range found; allowing ${resumeYears} years from resume.`
    };
  }

  const tooSenior = range.min !== null && range.min > resumeYears + bufferYears;
  const tooJunior = range.max !== null && range.max < resumeYears - bufferYears;
  const eligible = !tooSenior && !tooJunior;

  return {
    resumeYears,
    jobMinYears: range.min,
    jobMaxYears: range.max,
    eligible,
    explanation: eligible
      ? `Eligible by experience: resume ${resumeYears} years, job range ${range.min ?? "open"}-${range.max ?? "open"} years, ${bufferYears} year buffer.`
      : `Filtered by experience: resume ${resumeYears} years, job range ${range.min ?? "open"}-${range.max ?? "open"} years, ${bufferYears} year buffer.`
  };
}
