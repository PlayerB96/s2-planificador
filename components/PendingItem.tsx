import { SourceIcon } from "@/components/SourceIcon";
import {
  formatWhen,
  priorityLabel,
  sourceLabel,
  typeLabel,
} from "@/lib/pending";
import type { PendingItem as PendingItemType } from "@/types/pending";

type PendingItemProps = {
  item: PendingItemType;
  selected: boolean;
  onSelect: (item: PendingItemType) => void;
};

export function PendingItem({ item, selected, onSelect }: PendingItemProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className={`activity-card flex h-full w-full flex-col rounded-xl border px-4 py-3 text-left ${
        item.urgent
          ? "border-rose-300 bg-rose-50"
          : "border-stone-200 bg-white"
      } ${selected ? "ring-2 ring-stone-900" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium text-stone-900">{item.title}</p>
          <p className="mt-1 text-sm text-stone-600">
            {typeLabel(item.type)} · {formatWhen(item)} · {item.status}
          </p>
        </div>
        {item.urgent ? (
          <span className="shrink-0 rounded-full bg-rose-600 px-2 py-1 text-xs font-semibold text-white">
            Urgente
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs text-stone-600">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2 py-1">
          <SourceIcon source={item.source} size={14} />
          {sourceLabel(item.source)}
        </span>
        <span className="rounded-full bg-stone-100 px-2 py-1">
          {priorityLabel(item.priority)}
        </span>
        <span className="max-w-full truncate rounded-full bg-stone-100 px-2 py-1">
          {item.originalId}
        </span>
      </div>
    </button>
  );
}
