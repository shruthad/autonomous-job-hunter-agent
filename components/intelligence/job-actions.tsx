"use client";

import { useState } from "react";
import { BookmarkPlus, CheckCircle2, Loader2, XCircle } from "lucide-react";

export function IntelligenceJobActions({ jobId, compact = false }: { jobId: string; compact?: boolean }) {
  const [state, setState] = useState<"idle" | "saving" | "skipping" | "saved" | "skipped" | "error">("idle");

  async function runAction(action: "save" | "skip") {
    setState(action === "save" ? "saving" : "skipping");
    const response = await fetch(`/api/intelligence/jobs/${jobId}/${action}`, { method: "POST" });
    setState(response.ok ? (action === "save" ? "saved" : "skipped") : "error");
  }

  const buttonClass =
    "inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-70";

  return (
    <div className={compact ? "flex flex-wrap gap-2" : "flex flex-col gap-2 sm:flex-row"}>
      <button
        type="button"
        onClick={() => runAction("save")}
        disabled={state === "saving" || state === "skipping" || state === "saved"}
        className={`${buttonClass} bg-ink text-white hover:bg-coral`}
      >
        {state === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : state === "saved" ? <CheckCircle2 className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
        {state === "saved" ? "Saved" : "Save"}
      </button>
      <button
        type="button"
        onClick={() => runAction("skip")}
        disabled={state === "saving" || state === "skipping" || state === "skipped"}
        className={`${buttonClass} border border-ink/15 bg-white text-ink hover:border-coral hover:text-coral`}
      >
        {state === "skipping" ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
        {state === "skipped" ? "Skipped" : "Skip"}
      </button>
      {state === "error" ? <p className="text-sm font-semibold text-coral">Action failed. Try again.</p> : null}
    </div>
  );
}
