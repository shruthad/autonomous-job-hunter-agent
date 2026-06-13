import Link from "next/link";
import { BarChart3, Bot, Briefcase, FileText, MessageSquareText, Radar, Sparkles, Wand2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { SectionHeader } from "@/components/section-header";
import { phaseOneNavItems } from "@/lib/phase-one-data";

const actions = [
  { title: "Find new jobs", description: "Run company and remote ingestion, then review ranked jobs.", href: "/intelligence", icon: Radar },
  { title: "Rank best jobs", description: "Filter by high semantic fit, trusted jobs, and India-eligible remote.", href: "/intelligence", icon: Sparkles },
  { title: "Update resume profile", description: "Upload a real resume and refresh matching signals.", href: "/profile", icon: FileText },
  { title: "Generate cover letter", description: "Create editable cover letters for saved applications.", href: "/cover-letters", icon: Wand2 },
  { title: "Prepare interviews", description: "Generate ML, NLP, LLM, SQL, and behavioral questions.", href: "/interview", icon: MessageSquareText },
  { title: "Track pipeline", description: "Move jobs across saved, applied, interviewing, offer, rejected, skipped.", href: "/tracker", icon: Briefcase },
  { title: "Review analytics", description: "Inspect status mix, fit scores, missing skills, and weekly activity.", href: "/analytics", icon: BarChart3 }
];

export default function AgentPage() {
  return (
    <AppShell navItems={phaseOneNavItems}>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="AI action center"
            title="Career agent workspace"
            description="Start the right job-search action from one focused place."
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <Bot className="h-4 w-4 text-coral" aria-hidden="true" />
            Guided workflow
          </div>
        </div>
      </section>

      <section className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {actions.map((action) => (
          <Link key={action.title} href={action.href} className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-coral/40">
            <action.icon className="h-5 w-5 text-coral" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-semibold text-ink">{action.title}</h2>
            <p className="mt-2 text-sm leading-6 text-ink/60">{action.description}</p>
          </Link>
        ))}
      </section>
    </AppShell>
  );
}
