import { Brain, Building2, Globe2, MapPin, Satellite } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { DashboardMetricCard } from "@/components/dashboard-metric-card";
import { JobIntelligenceBoard } from "@/components/intelligence/job-intelligence-board";
import { SectionHeader } from "@/components/section-header";
import { getCareerIntelligenceData } from "@/lib/intelligence-data";
import { phaseOneNavItems } from "@/lib/phase-one-data";

export const dynamic = "force-dynamic";

export default async function IntelligencePage() {
  const data = await getCareerIntelligenceData();

  const metrics = [
    {
      label: "Processed jobs",
      value: data.metrics.eligibleCount.toString(),
      helper: "Eligible resume matches",
      icon: Satellite
    },
    {
      label: "Bangalore",
      value: data.metrics.bangaloreCount.toString(),
      helper: "Onsite or hybrid",
      icon: MapPin
    },
    {
      label: "Global remote",
      value: data.metrics.globalRemoteCount.toString(),
      helper: "Remote outside India",
      icon: Globe2
    },
    {
      label: "Best matches",
      value: data.metrics.highMatchCount.toString(),
      helper: "Strong resume alignment",
      icon: Brain
    }
  ];

  return (
    <AppShell navItems={phaseOneNavItems}>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="Career intelligence"
            title="Real-time job intelligence"
            description="Find Bangalore and global remote AI jobs, then rank them by resume match."
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <Satellite className="h-4 w-4 text-coral" aria-hidden="true" />
            {data.sources.filter((source) => source.enabled).length} enabled sources
          </div>
        </div>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <DashboardMetricCard key={metric.label} {...metric} />
        ))}
      </section>

      <section className="mt-5">
        <JobIntelligenceBoard jobs={data.jobs} eligibility={data.eligibility} />
      </section>

      <section className="mt-5 rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="Company coverage"
            title="Official portal coverage"
            description="Every registry company is listed here. Companies with zero jobs need either fresh ingestion, a live opening that matches your resume tags, or a custom adapter."
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <Building2 className="h-4 w-4 text-coral" aria-hidden="true" />
            {data.companyCoverage.filter((company) => company.hasJobs).length}/{data.companyCoverage.length} with official jobs
          </div>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {data.companyCoverage.map((company) => (
            <div key={company.company} className="rounded-md border border-ink/10 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{company.company}</p>
                  <p className="mt-1 text-xs text-ink/50">{company.platform}</p>
                </div>
                <span
                  className={
                    company.hasJobs
                      ? "rounded-md bg-moss/10 px-2 py-1 text-xs font-semibold text-moss"
                      : "rounded-md bg-coral/10 px-2 py-1 text-xs font-semibold text-coral"
                  }
                >
                  {company.officialJobCount} jobs
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
