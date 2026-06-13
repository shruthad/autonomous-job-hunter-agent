"use client";

import { useMemo, useState } from "react";
import type { Application, CoverLetter, Job, Resume } from "@prisma/client";
import { Loader2 } from "lucide-react";
import { applicationStatuses } from "@/lib/domain";
import { StatusBadge } from "@/components/status-badge";

type TrackerApplication = Application & {
  job: Job;
  resume: Resume | null;
  coverLetters: CoverLetter[];
};

export function ApplicationKanbanBoard({ applications }: { applications: TrackerApplication[] }) {
  const [items, setItems] = useState(applications);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const grouped = useMemo(() => {
    return applicationStatuses.reduce<Record<string, TrackerApplication[]>>((acc, status) => {
      acc[status] = items.filter((item) => item.status === status);
      return acc;
    }, {});
  }, [items]);

  async function updateStatus(applicationId: string, status: string) {
    setUpdatingId(applicationId);
    const previous = items;
    setItems((current) => current.map((item) => (item.id === applicationId ? { ...item, status } : item)));
    const response = await fetch(`/api/applications/${applicationId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });

    if (!response.ok) {
      setItems(previous);
    }

    setUpdatingId(null);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {applicationStatuses.map((status) => (
        <section key={status} className="min-h-56 rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <StatusBadge status={status} />
            <span className="text-xs font-semibold text-ink/45">{grouped[status].length}</span>
          </div>
          <div className="mt-4 space-y-3">
            {grouped[status].length ? (
              grouped[status].map((application) => (
                <article key={application.id} className="rounded-md border border-ink/10 bg-mist/60 p-3">
                  <p className="text-sm font-semibold text-ink">{application.job.title}</p>
                  <p className="mt-1 text-xs text-ink/55">{application.job.company}</p>
                  <p className="mt-2 text-xs font-semibold text-moss">{application.job.fitScore ?? "N/A"} fit</p>
                  <select
                    value={application.status}
                    onChange={(event) => updateStatus(application.id, event.target.value)}
                    disabled={updatingId === application.id}
                    className="mt-3 w-full rounded-md border border-ink/10 bg-white px-2 py-2 text-xs font-semibold text-ink outline-none focus:border-moss"
                  >
                    {applicationStatuses.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {updatingId === application.id ? (
                    <p className="mt-2 flex items-center gap-1 text-xs text-ink/55">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Updating
                    </p>
                  ) : null}
                </article>
              ))
            ) : (
              <p className="rounded-md border border-dashed border-ink/15 p-4 text-center text-xs text-ink/45">No jobs</p>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
