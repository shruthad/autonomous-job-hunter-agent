import {
  Activity,
  BarChart3,
  BriefcaseBusiness,
  CalendarClock,
  ClipboardList,
  ExternalLink,
  FileSearch,
  Radar,
  Send
} from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ApplicationTrackerTable } from "@/components/application-tracker-table";
import { DashboardMetricCard } from "@/components/dashboard-metric-card";
import { EmptyState } from "@/components/empty-state";
import { HomeWorkspaceTabs } from "@/components/home-workspace-tabs";
import { ResumeUploadPanel } from "@/components/resume-upload-panel";
import { SectionHeader } from "@/components/section-header";
import { StatusBadge } from "@/components/status-badge";
import { phaseOneNavItems } from "@/lib/phase-one-data";
import { getDashboardData } from "@/lib/dashboard";
import { formatDate, formatPercent } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getDashboardData();

  if (!data) {
    return (
      <AppShell navItems={phaseOneNavItems}>
        <EmptyState
          icon={BriefcaseBusiness}
          title="No local user found"
          description="Create the configured Supabase user with npm run db:seed, then upload a resume to start the pipeline."
        />
      </AppShell>
    );
  }

  const metrics = [
    {
      label: "Recommended jobs",
      value: data.recommendedJobs.length.toString(),
      helper: "Ranked by resume match",
      icon: Radar
    },
    {
      label: "Active resume",
      value: data.activeResume ? "Ready" : "Missing",
      helper: data.activeResume?.label ?? "Upload resume first",
      icon: FileSearch
    },
    {
      label: "Applied jobs",
      value: data.metrics.appliedJobs.toString(),
      helper: "Submitted applications",
      icon: Send
    },
    {
      label: "Upcoming follow-ups",
      value: data.metrics.upcomingFollowUps.toString(),
      helper: "Scheduled tracker reminders",
      icon: CalendarClock
    }
  ];

  return (
    <AppShell navItems={phaseOneNavItems}>
      <section className="flex flex-col gap-4 rounded-lg border border-ink/10 bg-white p-5 shadow-soft md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-moss">Resume-first career intelligence</p>
          <h1 className="mt-2 text-2xl font-semibold text-ink">Find jobs that match your resume</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-ink/65">
            Upload a resume, extract grounded skills and tools, and let the system rank jobs by overlap with those resume tags.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-md bg-mist px-3 py-2 text-sm font-semibold text-ink">
          <Activity className="h-4 w-4 text-coral" aria-hidden="true" />
          {data.activeApplications.length} active applications
        </div>
      </section>

      <section className="mt-5">
        <ResumeUploadPanel
          initialTargetRole={data.activeResume?.targetRole ?? ""}
          initialTotalExperienceYears={data.activeResume?.totalExperienceYears ?? null}
        />
      </section>

      <HomeWorkspaceTabs
        recommendations={
          <>
            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {metrics.map((metric) => (
                <DashboardMetricCard key={metric.label} {...metric} />
              ))}
            </section>
            <div className="mt-5 rounded-lg border border-ink/10 bg-white p-5">
          <SectionHeader
            eyebrow="Main KPI"
            title="Best resume-matched jobs"
            description="These eligible roles are re-ranked from ingested company portals and remote sources using tags and experience years extracted from your latest resume."
          />
          <div className="mt-5 space-y-3">
            {data.recommendedJobs.length > 0 ? (
              data.recommendedJobs.slice(0, 5).map((job) => (
                <div key={job.id} className="rounded-md border border-ink/10 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{job.title}</p>
                      <p className="mt-1 text-sm text-ink/60">
                        {job.company} {job.location ? `· ${job.location}` : ""}
                      </p>
                    </div>
                    <div className="rounded-md bg-moss/10 px-3 py-2 text-sm font-semibold text-moss">
                      {job.semanticMatchScore}% match
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-md bg-mist px-2 py-1 text-ink/60">{job.locationCategory}</span>
                    <span className="rounded-md bg-mist px-2 py-1 text-ink/60">{job.trustLevel}</span>
                  </div>
                  <Link href={`/intelligence/${job.id}`} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-moss hover:text-coral">
                    Review recommendation
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                </div>
              ))
            ) : (
              <EmptyState icon={Radar} title="No recommendations yet" description="Upload a resume and run job ingestion to rank matching opportunities." />
            )}
          </div>
            </div>
          </>
        }
        pipeline={
          <>
            <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-lg border border-ink/10 bg-white p-5">
          <SectionHeader
            eyebrow="Shortlist"
            title="High-fit saved jobs"
            description="Roles with strong alignment based on saved job analysis."
          />
          <div className="mt-5 space-y-3">
            {data.shortlistedJobs.length > 0 ? (
              data.shortlistedJobs.map((job) => (
                <div key={job.id} className="rounded-md border border-ink/10 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-semibold text-ink">{job.title}</p>
                      <p className="mt-1 text-sm text-ink/60">
                        {job.company} · {job.location ?? "Location open"}
                      </p>
                    </div>
                    <div className="rounded-md bg-moss/10 px-3 py-2 text-sm font-semibold text-moss">
                      {formatPercent(job.fitScore)}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-ink/65">{job.fitScoreExplanation ?? job.summary}</p>
                </div>
              ))
            ) : (
              <EmptyState
                icon={FileSearch}
                title="No shortlisted jobs yet"
                description="Jobs with fit score 80 or above will appear here."
              />
            )}
          </div>
              </div>

              <div className="rounded-lg border border-ink/10 bg-white p-5">
          <SectionHeader
            eyebrow="Follow-up queue"
            title="Upcoming follow-ups"
            description="Keep the pipeline warm without relying on memory."
          />
          <div className="mt-5 space-y-3">
            {data.upcomingFollowUps.length > 0 ? (
              data.upcomingFollowUps.map((application) => (
                <div key={application.id} className="rounded-md border border-ink/10 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">{application.job.company}</p>
                      <p className="mt-1 text-sm text-ink/60">{application.job.title}</p>
                    </div>
                    <StatusBadge status={application.status} />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-coral">{formatDate(application.followUpDate)}</p>
                  <p className="mt-2 text-sm leading-6 text-ink/60">{application.notes ?? "No follow-up notes yet"}</p>
                </div>
              ))
            ) : (
              <EmptyState
                icon={CalendarClock}
                title="No follow-ups scheduled"
                description="Add a follow-up date from the tracker when an application needs a nudge."
              />
            )}
          </div>
              </div>
            </section>

            <section className="mt-5 rounded-lg border border-ink/10 bg-white p-5">
        <SectionHeader
          eyebrow="Status snapshot"
          title="Application status mix"
          description="A compact read on where the current pipeline stands."
        />
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Object.entries(data.statusCounts).map(([status, count]) => (
            <div key={status} className="rounded-md border border-ink/10 p-3">
              <StatusBadge status={status} />
              <p className="mt-3 text-2xl font-semibold text-ink">{count}</p>
            </div>
          ))}
        </div>
            </section>

            <section className="mt-5">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="Tracker"
            title="Application tracker"
            description="Company, role, status, match score, dates, and notes."
          />
          <div className="flex items-center gap-2 text-sm text-ink/60">
            <ClipboardList className="h-4 w-4 text-moss" aria-hidden="true" />
            {data.applications.length} tracked rows
          </div>
        </div>
        <ApplicationTrackerTable applications={data.applications} />
            </section>
          </>
        }
        activity={
          <section>
            <SectionHeader
              eyebrow="Activity"
              title="Recent activity"
              description="System events from job saves, AI analysis, and tracker updates."
            />
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {data.recentActivity.map((activity) => (
                <div key={activity.id} className="rounded-md border border-ink/10 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-moss">
                    <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                    {activity.type.replaceAll("_", " ")}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-ink/70">{activity.message}</p>
                  <p className="mt-2 text-xs text-ink/45">{formatDate(activity.createdAt)}</p>
                </div>
              ))}
            </div>
          </section>
        }
      />

    </AppShell>
  );
}
