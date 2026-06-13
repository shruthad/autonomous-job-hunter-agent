import { PenLine } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { CoverLetterGeneratorForm } from "@/components/cover-letter-generator-form";
import { EmptyState } from "@/components/empty-state";
import { SectionHeader } from "@/components/section-header";
import { getCoverLetterData } from "@/lib/cover-letter-data";
import { phaseOneNavItems } from "@/lib/phase-one-data";

export const dynamic = "force-dynamic";

export default async function CoverLettersPage() {
  const data = await getCoverLetterData();
  const applications = data?.applications.filter((application) => application.status !== "SKIPPED") ?? [];

  return (
    <AppShell navItems={phaseOneNavItems}>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="Cover letters"
            title="Cover letter generator"
            description="Generate a tailored cover letter for a selected tracked job, edit the output, and save a version."
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <PenLine className="h-4 w-4 text-coral" aria-hidden="true" />
            {applications.length} eligible applications
          </div>
        </div>
      </section>

      <section className="mt-5">
        {applications.length > 0 ? (
          <CoverLetterGeneratorForm applications={applications} />
        ) : (
          <EmptyState
            icon={PenLine}
            title="No applications ready for cover letters"
            description="Save or apply to a job before generating a cover letter."
          />
        )}
      </section>
    </AppShell>
  );
}
