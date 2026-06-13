"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { BarChart3, Briefcase, Radar } from "lucide-react";

const tabs = [
  { id: "recommendations", label: "Recommendations", icon: Radar },
  { id: "pipeline", label: "Pipeline", icon: Briefcase },
  { id: "activity", label: "Activity", icon: BarChart3 }
];

export function HomeWorkspaceTabs({
  recommendations,
  pipeline,
  activity
}: {
  recommendations: ReactNode;
  pipeline: ReactNode;
  activity: ReactNode;
}) {
  const [active, setActive] = useState("recommendations");

  return (
    <section className="mt-6 rounded-lg border border-ink/10 bg-white p-3 shadow-soft sm:p-4">
      <div className="flex flex-wrap gap-2 border-b border-ink/10 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold ${
              active === tab.id ? "bg-ink text-white" : "bg-mist text-ink/70 hover:text-ink"
            }`}
          >
            <tab.icon className="h-4 w-4" aria-hidden="true" />
            {tab.label}
          </button>
        ))}
      </div>
      <div className="pt-4">
        {active === "recommendations" ? recommendations : null}
        {active === "pipeline" ? pipeline : null}
        {active === "activity" ? activity : null}
      </div>
    </section>
  );
}
