import { FileSearch } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { JobDiscoveryForm } from "@/components/job-discovery-form";
import { SectionHeader } from "@/components/section-header";
import { phaseOneNavItems } from "@/lib/phase-one-data";

export default function JobsPage() {
  return (
    <AppShell navItems={phaseOneNavItems}>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="JD analyzer"
            title="Job discovery"
            description="Paste a job description, save metadata, and generate an MVP AI fit score without scraping any platform."
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <FileSearch className="h-4 w-4 text-coral" aria-hidden="true" />
            Manual JD intake
          </div>
        </div>
      </section>

      <section className="mt-5">
        <JobDiscoveryForm />
      </section>
    </AppShell>
  );
}
