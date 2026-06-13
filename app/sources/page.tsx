import { AlertCircle, Building2, CheckCircle2, Clock, DatabaseZap, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { SectionHeader } from "@/components/section-header";
import { getSourceHealthData } from "@/lib/intelligence-data";
import { phaseOneNavItems } from "@/lib/phase-one-data";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SourcesPage() {
  const data = await getSourceHealthData();

  return (
    <AppShell navItems={phaseOneNavItems}>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="Source health"
            title="Ingestion sources"
            description="See which job sources are enabled, when they last ran, and whether they need configuration."
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <DatabaseZap className="h-4 w-4 text-coral" aria-hidden="true" />
            {data.sources.filter((source) => source.enabled).length} enabled
          </div>
        </div>
      </section>

      <section className="mt-5 grid gap-4">
        {data.sources.map((source) => (
          <article key={source.id} className="min-w-0 rounded-lg border border-ink/10 bg-white p-4 shadow-soft sm:p-5">
            <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={source.enabled ? "rounded-md bg-moss/10 px-2 py-1 text-xs font-semibold text-moss" : "rounded-md bg-mist px-2 py-1 text-xs font-semibold text-ink/55"}>
                    {source.enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-semibold text-ink">{source.name}</h2>
              </div>
              <div className="grid w-full gap-2 text-sm sm:grid-cols-2 xl:max-w-[18rem]">
                <Metric label="Processed" value={source.processedCount.toString()} />
                <Metric label="Status" value={source.latestLog?.status ?? "Not run"} />
              </div>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <StatusLine icon={Clock} label="Last fetched" value={source.lastFetchedAt ? formatDate(source.lastFetchedAt) : "Never"} />
              <StatusLine icon={source.latestLog?.status === "FAILED" ? AlertCircle : CheckCircle2} label="Last run" value={source.latestLog?.status ?? "No log"} />
            </div>
          </article>
        ))}
      </section>

      <section className="mt-5 rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="Company coverage"
            title="Top company career portals"
            description="Each company is registered for direct ATS ingestion or provider-backed search when the careers portal is custom."
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <Building2 className="h-4 w-4 text-coral" aria-hidden="true" />
            {data.companyCoverage.length} companies
          </div>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {data.companyCoverage.map((company) => (
            <article key={company.company} className="rounded-md border border-ink/10 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{company.company}</p>
                  <p className="mt-1 text-xs text-ink/55">
                    {company.category} · {company.region}
                  </p>
                </div>
                <span
                  className={
                    company.processedCount > 0
                      ? "rounded-md bg-moss/10 px-2 py-1 text-xs font-semibold text-moss"
                      : company.needsProviderKey
                        ? "rounded-md bg-coral/10 px-2 py-1 text-xs font-semibold text-coral"
                        : "rounded-md bg-mist px-2 py-1 text-xs font-semibold text-ink/55"
                  }
                >
                  {company.processedCount > 0 ? `${company.processedCount} jobs` : company.needsProviderKey ? "Needs key" : "No jobs"}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-md bg-mist px-2 py-1 text-xs font-semibold text-ink/65">
                  {company.platform === "PROVIDER_SEARCH" || company.platform === "CUSTOM_TODO" ? "Search provider" : "Direct ATS"}
                </span>
                {company.careerUrl ? (
                  <a
                    href={company.careerUrl}
                    className="inline-flex items-center gap-1 rounded-md bg-moss/10 px-2 py-1 text-xs font-semibold text-moss hover:text-coral"
                  >
                    Career portal
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-ink/10 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">{label}</p>
      <p className="mt-2 font-semibold text-ink">{value}</p>
    </div>
  );
}

function StatusLine({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="rounded-md bg-mist p-3 text-sm">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink/45">
        <Icon className="h-4 w-4 text-coral" aria-hidden="true" />
        {label}
      </p>
      <p className="mt-2 text-ink/70">{value}</p>
    </div>
  );
}
