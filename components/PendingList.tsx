import type { PendingItem as PendingItemType } from "@/types/pending";
import { PendingItem } from "./PendingItem";

type PendingListProps = {
  items: PendingItemType[];
  selectedId: string | null;
  onSelect: (item: PendingItemType) => void;
};

export function PendingList({ items, selectedId, onSelect }: PendingListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-stone-300 bg-white px-4 py-10 text-center text-sm text-stone-600">
        No hay pendientes para este filtro.
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {items.map((item) => (
        <li key={item.id} className="min-w-0">
          <PendingItem
            item={item}
            selected={item.id === selectedId}
            onSelect={onSelect}
          />
        </li>
      ))}
    </ul>
  );
}
