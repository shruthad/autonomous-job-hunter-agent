import { FileText, Target, UserRound } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { ResumeUploadPanel } from "@/components/resume-upload-panel";
import { SectionHeader } from "@/components/section-header";
import { getProfileData } from "@/lib/profile-data";
import { phaseOneNavItems } from "@/lib/phase-one-data";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const data = await getProfileData();

  if (!data) {
    return (
      <AppShell navItems={phaseOneNavItems}>
        <EmptyState icon={UserRound} title="No profile found" description="Create the configured app user, then upload a resume profile." />
      </AppShell>
    );
  }

  return (
    <AppShell navItems={phaseOneNavItems}>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="Candidate profile"
            title={data.user.name}
            description="Your resume profile drives semantic matching, skill gaps, and job ranking."
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <UserRound className="h-4 w-4 text-coral" aria-hidden="true" />
            {data.applicationsCount} tracked applications
          </div>
        </div>
      </section>

      <section className="mt-5">
        <ResumeUploadPanel
          initialTargetRole={data.activeResume?.targetRole ?? ""}
          initialTotalExperienceYears={data.activeResume?.totalExperienceYears ?? null}
        />
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[1fr_1fr]">
        <article className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <FileText className="h-4 w-4 text-coral" aria-hidden="true" />
            Active resume
          </div>
          {data.activeResume ? (
            <>
              <h2 className="mt-3 text-lg font-semibold text-ink">{data.activeResume.label}</h2>
              <p className="mt-1 text-sm text-ink/55">{data.activeResume.targetRole ?? "No target role set"}</p>
              <p className="mt-2 text-sm font-semibold text-moss">
                {data.activeResume.totalExperienceYears ?? "Auto-detected"} years experience, jobs filtered with +/-1 year buffer
              </p>
              <p className="mt-4 rounded-md bg-mist p-4 text-sm leading-7 text-ink/70">{data.activeResume.content}</p>
            </>
          ) : (
            <p className="mt-4 text-sm text-ink/60">No resume has been saved yet.</p>
          )}
        </article>

        <article className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Target className="h-4 w-4 text-coral" aria-hidden="true" />
            Matching profile
          </div>
          <Section title="Detected skills" items={data.skills} />
          <Section title="ATS keywords" items={data.keywords} />
          <Section title="Target roles" items={data.targetRoles} />
        </article>
      </section>
    </AppShell>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="mt-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.length ? (
          items.map((item) => (
            <span key={item} className="rounded-md bg-moss/10 px-2 py-1 text-xs font-semibold text-moss">
              {item}
            </span>
          ))
        ) : (
          <span className="text-sm text-ink/55">No data yet</span>
        )}
      </div>
    </div>
  );
}
