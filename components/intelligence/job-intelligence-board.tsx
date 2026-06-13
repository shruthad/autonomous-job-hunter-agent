"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Brain, ExternalLink, Eye, Filter, RotateCw } from "lucide-react";
import { IntelligenceJobActions } from "@/components/intelligence/job-actions";

type IntelligenceJob = {
  id: string;
  sourceName: string;
  title: string;
  company: string;
  location: string | null;
  url: string | null;
  description: string;
  detectedSkills: string;
  locationCategory: string;
  remoteEligibilityScore: number;
  indiaEligible: boolean;
  remoteEligibilityExplanation: string;
  freshnessScore: number;
  authenticityScore: number;
  fakeProbability: number;
  trustLevel: string;
  authenticityExplanation: string;
  semanticMatchScore: number;
  skillMatchPct: number;
  experienceMatchPct: number;
  domainMatchPct: number;
  missingSkills: string;
  strongestSections: string;
  weakAreas: string;
  lastSeenAt: Date | string;
};

type EligibilitySummary = {
  eligibleOnlyDefault: boolean;
  resumeYears: number | null;
  experienceRange: string;
  indiaEligibleCount: number;
  globalRemoteCount: number;
  bangaloreCount: number;
};

function isExperienceStretch(job: IntelligenceJob) {
  return parseList(job.weakAreas).some((area) => area.toLowerCase().includes("filtered by experience"));
}

function isLocationEligible(job: IntelligenceJob) {
  return (
    job.locationCategory === "Bangalore Onsite" ||
    job.locationCategory === "Bangalore Hybrid" ||
    (job.locationCategory === "India Remote" && job.indiaEligible) ||
    (job.locationCategory === "Global Remote" && job.indiaEligible)
  );
}

function isEligible(job: IntelligenceJob) {
  return job.semanticMatchScore > 0 && !isExperienceStretch(job) && isLocationEligible(job);
}

export function JobIntelligenceBoard({ jobs, eligibility }: { jobs: IntelligenceJob[]; eligibility: EligibilitySummary }) {
  const [filter, setFilter] = useState("all");
  const [eligibleOnly, setEligibleOnly] = useState(eligibility.eligibleOnlyDefault);
  const [showStretchRoles, setShowStretchRoles] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (eligibleOnly && !isEligible(job)) {
        return false;
      }
      if (!showStretchRoles && isExperienceStretch(job)) {
        return false;
      }
      if (filter === "bangalore") {
        return job.locationCategory === "Bangalore Onsite" || job.locationCategory === "Bangalore Hybrid";
      }
      if (filter === "globalRemote") {
        return job.locationCategory === "Global Remote";
      }
      if (filter === "trusted") {
        return job.trustLevel === "Highly Trusted" || job.trustLevel === "Likely Real";
      }
      if (filter === "highMatch") {
        return job.semanticMatchScore >= 70;
      }
      if (filter === "companyPortals") {
        return [
          "Amazon Careers",
          "Atlassian Careers",
          "Greenhouse Boards",
          "Lever Companies",
          "Ashby Boards",
          "SmartRecruiters Companies",
          "Workday Companies",
          "Top 30 Provider Search"
        ].includes(job.sourceName);
      }
      return true;
    });
  }, [eligibleOnly, filter, jobs, showStretchRoles]);

  async function runIngestion() {
    setIsRunning(true);
    setMessage(null);
    const response = await fetch("/api/intelligence/ingest", { method: "POST" });
    const body = await response.json();
    setIsRunning(false);
    setMessage(response.ok ? `Ingestion finished for ${body.logs.length} sources. Refresh to see new jobs.` : "Ingestion failed.");
  }

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <Filter className="h-4 w-4 text-coral" aria-hidden="true" />
            <span>{filteredJobs.length} jobs shown</span>
          </div>
          <div className="flex flex-col gap-3 lg:flex-row">
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
            >
              <option value="all">All intelligence jobs</option>
              <option value="highMatch">Best matches</option>
              <option value="bangalore">Bangalore only</option>
              <option value="globalRemote">Global remote</option>
              <option value="trusted">Trusted only</option>
              <option value="companyPortals">Top companies</option>
            </select>
            <label className="inline-flex items-center gap-2 rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold text-ink/70">
              <input
                type="checkbox"
                checked={eligibleOnly}
                onChange={(event) => setEligibleOnly(event.target.checked)}
                className="h-4 w-4 accent-moss"
              />
              Eligible only
            </label>
            <label className="inline-flex items-center gap-2 rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold text-ink/70">
              <input
                type="checkbox"
                checked={showStretchRoles}
                onChange={(event) => setShowStretchRoles(event.target.checked)}
                className="h-4 w-4 accent-coral"
              />
              Show stretch roles
            </label>
            <button
              type="button"
              onClick={runIngestion}
              disabled={isRunning}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-coral disabled:cursor-not-allowed disabled:opacity-70"
            >
              <RotateCw className={isRunning ? "h-4 w-4 animate-spin" : "h-4 w-4"} aria-hidden="true" />
              Run ingestion
            </button>
          </div>
        </div>
        <div className="mt-4 grid gap-3 text-sm md:grid-cols-3">
          <SummaryPill label="Experience range" value={eligibility.experienceRange} />
          <SummaryPill label="Remote India eligible" value={`${eligibility.indiaEligibleCount} jobs`} />
          <SummaryPill label="Bangalore eligible" value={`${eligibility.bangaloreCount} jobs`} />
        </div>
        {message ? <p className="mt-3 text-sm font-semibold text-moss">{message}</p> : null}
      </section>

      <section className="grid gap-4">
        {filteredJobs.length ? (
          filteredJobs.map((job) => <JobCard key={job.id} job={job} />)
        ) : (
          <div className="rounded-lg border border-dashed border-ink/20 bg-white p-8 text-center text-sm text-ink/60">
            No ingested jobs match this filter yet. Run ingestion or enable more sources.
          </div>
        )}
      </section>
    </div>
  );
}

function JobCard({ job }: { job: IntelligenceJob }) {
  const skills = parseList(job.detectedSkills).slice(0, 8);
  const missingSkills = parseList(job.missingSkills).slice(0, 5);
  const stretch = isExperienceStretch(job);
  return (
    <article className="min-w-0 rounded-lg border border-ink/10 bg-white p-4 shadow-soft sm:p-5">
      <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-moss/10 px-2 py-1 text-xs font-semibold text-moss">{job.locationCategory}</span>
            <span className={trustBadgeClass(job.trustLevel)}>{job.trustLevel}</span>
            {job.indiaEligible ? (
              <span className="rounded-md bg-coral/10 px-2 py-1 text-xs font-semibold text-coral">India eligible</span>
            ) : null}
            {job.sourceName === "Top 30 Provider Search" ? (
              <span className="rounded-md bg-moss/10 px-2 py-1 text-xs font-semibold text-moss">Official portal</span>
            ) : null}
            {job.sourceName === "Workday Companies" ? (
              <span className="rounded-md bg-moss/10 px-2 py-1 text-xs font-semibold text-moss">Official ATS</span>
            ) : null}
            {stretch ? <span className="rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700">Stretch role</span> : null}
          </div>
          <h2 className="mt-3 text-lg font-semibold text-ink">{job.title}</h2>
          <p className="mt-1 text-sm text-ink/60">
            {job.company} {job.location ? `· ${job.location}` : ""}
          </p>
        </div>
        <Score value={job.semanticMatchScore} />
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-6 text-ink/65">{job.description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {skills.map((skill) => (
          <span key={skill} className="rounded-md bg-mist px-2 py-1 text-xs font-semibold text-ink/70">
            {skill}
          </span>
        ))}
      </div>
      <TagGroup title="Improve match with" items={missingSkills.length ? missingSkills : parseList(job.weakAreas).slice(0, 5)} />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link href={`/intelligence/${job.id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-coral">
          Review details
          <Eye className="h-4 w-4" aria-hidden="true" />
        </Link>
        {job.url ? (
          <a href={job.url} className="inline-flex items-center gap-2 text-sm font-semibold text-moss hover:text-coral">
            Open job
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : null}
        <IntelligenceJobActions jobId={job.id} compact />
      </div>
    </article>
  );
}

function SummaryPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-mist p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">{label}</p>
      <p className="mt-1 font-semibold text-ink">{value}</p>
    </div>
  );
}

function TagGroup({ title, items }: { title: string; items: string[] }) {
  if (!items.length) {
    return null;
  }

  return (
    <div className="mt-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <span key={item} className="rounded-md bg-coral/10 px-2 py-1 text-xs font-semibold text-coral">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function Score({ value }: { value: number }) {
  return (
    <div className="w-full rounded-md border border-ink/10 p-3 text-sm xl:max-w-40">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink/45">
        <Brain className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
        Match
      </div>
      <p className="mt-2 text-xl font-semibold text-ink">{value}%</p>
    </div>
  );
}

function parseList(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function trustBadgeClass(trustLevel: string) {
  if (trustLevel === "Highly Trusted") {
    return "rounded-md bg-moss/15 px-2 py-1 text-xs font-semibold text-moss";
  }
  if (trustLevel === "Likely Real") {
    return "rounded-md bg-sky/20 px-2 py-1 text-xs font-semibold text-ink/70";
  }
  if (trustLevel === "Suspicious") {
    return "rounded-md bg-coral/10 px-2 py-1 text-xs font-semibold text-coral";
  }
  return "rounded-md bg-ink px-2 py-1 text-xs font-semibold text-white";
}
