"use client";

import { AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { phaseOneNavItems } from "@/lib/phase-one-data";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <AppShell navItems={phaseOneNavItems}>
      <div className="rounded-lg border border-ink/10 bg-white p-6 shadow-soft">
        <EmptyState
          icon={AlertTriangle}
          title="Dashboard data could not load"
          description="The Supabase database may need to be configured and seeded before the dashboard can render."
        />
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={reset}
            className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-coral"
          >
            Retry
          </button>
        </div>
      </div>
    </AppShell>
  );
}
