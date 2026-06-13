"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, FilePlus2, Loader2, Sparkles } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";

type AnalysisResponse = {
  job: {
    id: string;
    title: string;
    company: string;
    location: string | null;
    salary: string | null;
    fitScore: number | null;
    recommendation: string | null;
    summary: string | null;
    fitScoreExplanation: string | null;
    application: { status: string } | null;
    skillGaps: { id: string; skill: string; recommendation: string | null }[];
  };
  analysis: {
    skills: string[];
    atsKeywords: string[];
    missingSignals: string[];
  };
};

export function JobDiscoveryForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [description, setDescription] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setResult(null);

    const form = new FormData(event.currentTarget);
    const payload = {
      title: String(form.get("title") ?? ""),
      company: String(form.get("company") ?? ""),
      location: String(form.get("location") ?? ""),
      link: String(form.get("link") ?? ""),
      salary: String(form.get("salary") ?? ""),
      description
    };

    const response = await fetch("/api/jobs/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const body = await response.json();
    setIsLoading(false);

    if (!response.ok) {
      setError(body.error ?? "Could not analyze this job.");
      return;
    }

    setResult(body);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
      <form onSubmit={handleSubmit} className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-moss">Manual JD paste</p>
            <h2 className="mt-1 text-lg font-semibold text-ink">Save and analyze a job</h2>
            <p className="mt-1 text-sm leading-6 text-ink/60">
              Paste a job description from any source. The MVP does not scrape LinkedIn or job boards.
            </p>
          </div>
          <FilePlus2 className="h-5 w-5 shrink-0 text-coral" aria-hidden="true" />
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-semibold text-ink">Role title</span>
            <input
              name="title"
              placeholder="Role title from the job posting"
              className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-ink">Company</span>
            <input
              name="company"
              placeholder="Company name"
              className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-ink">Location</span>
            <input
              name="location"
              placeholder="City, country, remote, or hybrid"
              className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-ink">Salary</span>
            <input
              name="salary"
              placeholder="Optional compensation range"
              className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm font-semibold text-ink">Job link</span>
            <input
              name="link"
              placeholder="https://company.com/careers/job-id"
              className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm font-semibold text-ink">Job description</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={10}
              placeholder="Paste the real job description here."
              className="mt-2 w-full resize-y rounded-md border border-ink/15 bg-white px-3 py-2 text-sm leading-6 outline-none focus:border-moss"
            />
          </label>
        </div>

        {error ? (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        ) : null}

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink/55">Manual save creates a real tracked application row.</p>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-coral disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
            Analyze and save
          </button>
        </div>
      </form>

      <aside className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-moss">AI fit output</p>
            <h2 className="mt-1 text-lg font-semibold text-ink">Analysis result</h2>
          </div>
          <Sparkles className="h-5 w-5 text-coral" aria-hidden="true" />
        </div>

        {isLoading ? (
          <div className="mt-6 space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-md bg-mist" />
            ))}
          </div>
        ) : result ? (
          <div className="mt-5 space-y-5">
            <div className="rounded-md border border-ink/10 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{result.job.title}</p>
                  <p className="mt-1 text-sm text-ink/60">
                    {result.job.company} · {result.job.location ?? "Location open"}
                  </p>
                </div>
                {result.job.application ? <StatusBadge status={result.job.application.status} /> : null}
              </div>
              <div className="mt-4 flex items-end gap-2">
                <p className="text-4xl font-semibold text-ink">{result.job.fitScore}%</p>
                <p className="pb-1 text-sm font-semibold text-coral">{result.job.recommendation}</p>
              </div>
              <p className="mt-3 text-sm leading-6 text-ink/65">{result.job.fitScoreExplanation}</p>
            </div>

            <ResultList title="Extracted skills" items={result.analysis.skills} />
            <ResultList title="ATS keywords" items={result.analysis.atsKeywords} />
            <ResultList title="Missing target signals" items={result.analysis.missingSignals} />

            <div className="flex items-center gap-2 rounded-md bg-moss/10 p-3 text-sm font-semibold text-moss">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Saved to dashboard and tracker
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-md border border-dashed border-ink/20 p-6 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-gold" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-ink">Analysis will appear here</p>
            <p className="mt-1 text-sm leading-6 text-ink/60">
              You will get a fit score, recommendation, extracted skills, ATS keywords, and missing signals.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}

function ResultList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.length > 0 ? (
          items.map((item) => (
            <span key={item} className="rounded-md bg-mist px-2 py-1 text-xs font-semibold text-ink/70">
              {item}
            </span>
          ))
        ) : (
          <span className="text-sm text-ink/55">None detected</span>
        )}
      </div>
    </div>
  );
}
