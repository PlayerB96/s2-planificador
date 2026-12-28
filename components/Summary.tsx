import { formatSummary } from "@/lib/pending";
import type { PendingSummary } from "@/types/pending";

type SummaryProps = {
  summary: PendingSummary;
};

export function Summary({ summary }: SummaryProps) {
  return (
    <p className="rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700">
      {formatSummary(summary)}
    </p>
  );
}
