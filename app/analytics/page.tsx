import { BarChart3, BriefcaseBusiness, Gauge, Layers3, SearchX } from "lucide-react";
import { AnalyticsCharts } from "@/components/analytics-charts";
import { AppShell } from "@/components/app-shell";
import { DashboardMetricCard } from "@/components/dashboard-metric-card";
import { EmptyState } from "@/components/empty-state";
import { SectionHeader } from "@/components/section-header";
import { getAnalyticsData } from "@/lib/analytics-data";
import { phaseOneNavItems } from "@/lib/phase-one-data";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const data = await getAnalyticsData();

  if (!data) {
    return (
      <AppShell navItems={phaseOneNavItems}>
        <EmptyState
          icon={BarChart3}
          title="No analytics data found"
          description="Save jobs and move applications through the tracker to populate analytics."
        />
      </AppShell>
    );
  }

  const metrics = [
    {
      label: "Applications",
      value: data.metrics.totalApplications.toString(),
      helper: "Tracked rows",
      icon: Layers3
    },
    {
      label: "Jobs",
      value: data.metrics.totalJobs.toString(),
      helper: "Saved opportunities",
      icon: BriefcaseBusiness
    },
    {
      label: "Avg fit score",
      value: `${data.metrics.averageFitScore}%`,
      helper: "Across analyzed jobs",
      icon: Gauge
    },
    {
      label: "Skill gaps",
      value: data.metrics.missingSkillCount.toString(),
      helper: "Unique top gaps",
      icon: SearchX
    }
  ];

  return (
    <AppShell navItems={phaseOneNavItems}>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="Analytics"
            title="Pipeline analytics"
            description="Review application status, fit-score spread, missing skills, company/location mix, and weekly activity."
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <BarChart3 className="h-4 w-4 text-coral" aria-hidden="true" />
            Live from Supabase
          </div>
        </div>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <DashboardMetricCard key={metric.label} {...metric} />
        ))}
      </section>

      <section className="mt-5">
        <AnalyticsCharts
          statusCounts={data.statusCounts}
          fitScoreDistribution={data.fitScoreDistribution}
          missingSkillCounts={data.missingSkillCounts}
          companyCounts={data.companyCounts}
          locationCounts={data.locationCounts}
          weeklyActivity={data.weeklyActivity}
        />
      </section>
    </AppShell>
  );
}
