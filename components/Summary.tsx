import { SourceIcon } from "@/components/SourceIcon";
import { formatSummary } from "@/lib/pending";
import type { PendingSource, PendingSummary } from "@/types/pending";

type SummaryProps = {
  summary: PendingSummary;
};

const SUMMARY_ITEMS: {
  key: keyof PendingSummary;
  source: PendingSource;
  label: string;
}[] = [
  { key: "meetings", source: "calendar", label: "reuniones" },
  { key: "tickets", source: "jira", label: "tickets" },
  { key: "notes", source: "notion", label: "notas" },
];

export function Summary({ summary }: SummaryProps) {
  return (
    <p
      className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-stone-200 bg-white px-3 py-1.5 text-sm leading-5 text-stone-700"
      aria-label={formatSummary(summary)}
    >
      {SUMMARY_ITEMS.map((item, index) => (
        <span key={item.key} className="inline-flex items-center gap-2">
          {index > 0 ? (
            <span className="text-stone-400" aria-hidden="true">
              ·
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <SourceIcon source={item.source} size={16} />
            <span>
              {summary[item.key]} {item.label}
            </span>
          </span>
        </span>
      ))}
    </p>
  );
}
