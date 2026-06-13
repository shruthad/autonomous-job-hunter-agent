import { titleCaseStatus } from "@/lib/format";
import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  SAVED: "bg-gold/15 text-ink ring-gold/30",
  APPLIED: "bg-moss/15 text-moss ring-moss/25",
  INTERVIEWING: "bg-coral/15 text-coral ring-coral/25",
  OFFER: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  REJECTED: "bg-rose-100 text-rose-700 ring-rose-200",
  SKIPPED: "bg-zinc-100 text-zinc-600 ring-zinc-200"
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold ring-1 ring-inset",
        statusStyles[status] ?? "bg-zinc-100 text-zinc-600 ring-zinc-200"
      )}
    >
      {titleCaseStatus(status)}
    </span>
  );
}
