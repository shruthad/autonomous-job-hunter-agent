import { MessagesSquare } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { InterviewPrepForm } from "@/components/interview-prep-form";
import { SectionHeader } from "@/components/section-header";
import { getInterviewPrepData } from "@/lib/interview-data";
import { phaseOneNavItems } from "@/lib/phase-one-data";

export const dynamic = "force-dynamic";

export default async function InterviewPage() {
  const data = await getInterviewPrepData();
  const jobs = data?.jobs ?? [];

  return (
    <AppShell navItems={phaseOneNavItems}>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="Interview prep"
            title="Interview question generator"
            description="Generate technical, behavioral, ML, NLP, LLM, and SQL questions with sample answers and mock mode."
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <MessagesSquare className="h-4 w-4 text-coral" aria-hidden="true" />
            {jobs.length} saved jobs
          </div>
        </div>
      </section>

      <section className="mt-5">
        {jobs.length > 0 ? (
          <InterviewPrepForm jobs={jobs} />
        ) : (
          <EmptyState
            icon={MessagesSquare}
            title="No jobs ready for interview prep"
            description="Save a job first, then generate interview questions for it."
          />
        )}
      </section>
    </AppShell>
  );
}
