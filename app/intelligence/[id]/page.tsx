import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeft, ExternalLink, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { IntelligenceJobActions } from "@/components/intelligence/job-actions";
import { SectionHeader } from "@/components/section-header";
import { getIntelligenceJobDetail } from "@/lib/intelligence-data";
import { phaseOneNavItems } from "@/lib/phase-one-data";

export const dynamic = "force-dynamic";

function parseList(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export default async function IntelligenceJobDetailPage({ params }: { params: { id: string } }) {
  const job = await getIntelligenceJobDetail(params.id);

  if (!job) {
    notFound();
  }

  const skills = parseList(job.detectedSkills);
  const missingSkills = parseList(job.missingSkills);
  const weakAreas = parseList(job.weakAreas);

  return (
    <AppShell navItems={phaseOneNavItems}>
      <Link href="/intelligence" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-moss hover:text-coral">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to intelligence
      </Link>

      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <SectionHeader
            eyebrow="Job recommendation"
            title={job.title}
            description={`${job.company}${job.location ? ` · ${job.location}` : ""}`}
          />
          <IntelligenceJobActions jobId={job.id} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge>{job.locationCategory}</Badge>
          <Badge>{job.indiaEligible ? "India eligible" : "Needs eligibility review"}</Badge>
          <Badge>{job.trustLevel}</Badge>
        </div>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-3">
        <Score label="Resume match" value={`${job.semanticMatchScore}%`} />
        <Score label="Trust" value={job.trustLevel} />
        <Score label="Remote" value={job.indiaEligible ? "Eligible" : "Review"} />
      </section>

      <section className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <article className="min-w-0 rounded-lg border border-ink/10 bg-white p-4 shadow-soft sm:p-5">
          <h2 className="text-base font-semibold text-ink">Job description</h2>
          <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-ink/70">{job.description}</p>
          {job.url ? (
            <a href={job.url} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-moss hover:text-coral">
              Open source job
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}
        </article>

        <aside className="space-y-5">
          <Panel title="Why this job">
            <Insight icon={Sparkles} text={`Resume tag match ${job.skillMatchPct}%, experience match ${job.experienceMatchPct}%, job skill coverage ${job.domainMatchPct}%.`} />
          </Panel>

          <Panel title="Matched skills">
            <TagList items={skills} empty="No skills extracted yet." />
          </Panel>

          <Panel title="Improve match">
            <TagList items={missingSkills.length ? missingSkills : weakAreas} empty="No major weak areas detected." tone="coral" />
          </Panel>
        </aside>
      </section>
    </AppShell>
  );
}

function Score({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">{label}</p>
      <p className="mt-3 text-xl font-semibold text-ink">{value}</p>
    </div>
  );
}

function Badge({ children }: { children: string }) {
  return <span className="rounded-md bg-mist px-2 py-1 text-xs font-semibold text-ink/70">{children}</span>;
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

function Insight({ icon: Icon, text }: { icon: typeof Sparkles; text: string }) {
  return (
    <p className="rounded-md bg-mist p-3 text-sm leading-6 text-ink/65">
      <Icon className="mr-1 inline h-4 w-4 text-coral" aria-hidden="true" />
      {text}
    </p>
  );
}

function TagList({ items, empty, tone = "moss" }: { items: string[]; empty: string; tone?: "moss" | "coral" }) {
  if (!items.length) {
    return <p className="text-sm text-ink/55">{empty}</p>;
  }

  const color = tone === "moss" ? "bg-moss/10 text-moss" : "bg-coral/10 text-coral";

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span key={item} className={`rounded-md px-2 py-1 text-xs font-semibold ${color}`}>
          {item}
        </span>
      ))}
    </div>
  );
}
