import { FILTERS } from "@/lib/pending";
import type { FilterId } from "@/types/pending";

type FiltersProps = {
  activeFilter: FilterId;
  onChange: (filter: FilterId) => void;
};

export function Filters({ activeFilter, onChange }: FiltersProps) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtros rápidos">
      {FILTERS.map((filter) => {
        const isActive = filter.id === activeFilter;

        return (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(filter.id)}
            className={`rounded-full px-3 py-2 text-sm font-medium transition ${
              isActive
                ? "bg-stone-900 text-white"
                : "border border-stone-200 bg-white text-stone-700 hover:border-stone-400"
            }`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
