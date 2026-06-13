export type RemoteEligibility = {
  score: number;
  indiaEligible: boolean;
  explanation: string;
};

const goodSignals = [
  "remote worldwide",
  "global remote",
  "work from anywhere",
  "anywhere in the world",
  "apac",
  "asia",
  "contractor accepted",
  "contractor",
  "distributed team",
  "remote-first"
];

const badSignals = [
  "us only",
  "usa only",
  "eu only",
  "uk only",
  "canada only",
  "must reside",
  "must be located",
  "authorized to work in the united states",
  "visa sponsorship not available",
  "requires security clearance"
];

export function scoreRemoteEligibility(location: string | null | undefined, description: string): RemoteEligibility {
  const text = `${location ?? ""} ${description}`.toLowerCase();
  let score = /\bremote\b/.test(text) ? 55 : 20;
  const positives = goodSignals.filter((signal) => text.includes(signal));
  const negatives = badSignals.filter((signal) => text.includes(signal));

  score += positives.length * 12;
  score -= negatives.length * 22;

  if (/\b(india|ist|apac|asia)\b/.test(text)) {
    score += 12;
  }
  if (/\b(bangalore|bengaluru)\b/.test(text)) {
    score += 8;
  }

  score = Math.max(0, Math.min(100, score));

  const indiaEligible = score >= 65 && negatives.length === 0;
  const explanation = [
    positives.length ? `Positive signals: ${positives.join(", ")}.` : "No strong global remote signal detected.",
    negatives.length ? `Restrictions found: ${negatives.join(", ")}.` : "No hard India exclusion detected.",
    indiaEligible ? "Likely accessible from India." : "Needs manual eligibility review before applying."
  ].join(" ");

  return { score, indiaEligible, explanation };
}
