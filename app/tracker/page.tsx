import { ClipboardList } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ApplicationKanbanBoard } from "@/components/application-kanban-board";
import { ApplicationTrackerTable } from "@/components/application-tracker-table";
import { EmptyState } from "@/components/empty-state";
import { SectionHeader } from "@/components/section-header";
import { getDashboardData } from "@/lib/dashboard";
import { phaseOneNavItems } from "@/lib/phase-one-data";

export const dynamic = "force-dynamic";

export default async function TrackerPage() {
  const data = await getDashboardData();

  if (!data) {
    return (
      <AppShell navItems={phaseOneNavItems}>
        <EmptyState
          icon={ClipboardList}
          title="No tracker data found"
          description="Create your configured user and save a job to start tracking real applications."
        />
      </AppShell>
    );
  }

  return (
    <AppShell navItems={phaseOneNavItems}>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="Tracker"
            title="Application tracker"
            description="Company, role, status, match score, applied date, follow-up date, and notes."
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <ClipboardList className="h-4 w-4 text-coral" aria-hidden="true" />
            {data.applications.length} applications
          </div>
        </div>
      </section>

      <section className="mt-5">
        <h2 className="mb-3 text-base font-semibold text-ink">Pipeline board</h2>
        <ApplicationKanbanBoard applications={data.applications} />
      </section>

      <section className="mt-5">
        <h2 className="mb-3 text-base font-semibold text-ink">Detailed table</h2>
        <ApplicationTrackerTable applications={data.applications} />
      </section>
    </AppShell>
  );
}
