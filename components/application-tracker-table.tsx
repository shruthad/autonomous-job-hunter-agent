import type { Application, CoverLetter, Job, Resume } from "@prisma/client";
import { ExternalLink } from "lucide-react";
import { formatDate, formatPercent } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { TableProperties } from "lucide-react";

type TrackerApplication = Application & {
  job: Job;
  resume: Resume | null;
  coverLetters: CoverLetter[];
};

export function ApplicationTrackerTable({ applications }: { applications: TrackerApplication[] }) {
  if (applications.length === 0) {
    return (
      <EmptyState
        icon={TableProperties}
        title="No applications yet"
        description="Applications will appear here after you save or analyze a job."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-ink/10 bg-white shadow-soft">
      <div className="overflow-x-auto">
        <table className="min-w-[44rem] divide-y divide-ink/10 text-left text-sm">
          <thead className="bg-mist">
            <tr className="text-xs font-semibold uppercase tracking-wide text-ink/55">
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Fit</th>
              <th className="px-4 py-3">Applied</th>
              <th className="px-4 py-3">Follow-up</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {applications.map((application) => (
              <tr key={application.id} className="align-top">
                <td className="px-4 py-4 font-medium text-ink">{application.job.company}</td>
                <td className="px-4 py-4">
                  <div className="max-w-56">
                    <p className="font-medium text-ink">{application.job.title}</p>
                    <p className="mt-1 text-xs text-ink/55">{application.job.location ?? "Location open"}</p>
                    {application.job.link ? (
                      <a
                        href={application.job.link}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-moss hover:text-coral"
                      >
                        Job link
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <StatusBadge status={application.status} />
                </td>
                <td className="px-4 py-4 font-semibold text-ink">{formatPercent(application.job.fitScore)}</td>
                <td className="px-4 py-4 text-ink/70">{formatDate(application.appliedDate)}</td>
                <td className="px-4 py-4 text-ink/70">{formatDate(application.followUpDate)}</td>
                <td className="px-4 py-4 text-ink/65">
                  <p className="max-w-64 leading-6">{application.notes ?? "No notes yet"}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
