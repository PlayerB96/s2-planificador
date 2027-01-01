import type { ReactNode } from "react";
import { SourceIcon } from "@/components/SourceIcon";
import { SOURCE_FILTERS, VIEW_FILTERS } from "@/lib/pending";
import type {
  SourceFilterId,
  ViewFilterId,
} from "@/types/pending";

type FiltersProps = {
  viewFilter: ViewFilterId;
  sourceFilter: SourceFilterId;
  onViewChange: (filter: ViewFilterId) => void;
  onSourceChange: (filter: SourceFilterId) => void;
};

function filterChipClass(isActive: boolean): string {
  return `inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-stone-900 text-white"
      : "border border-stone-200 bg-white text-stone-700 hover:border-stone-400"
  }`;
}

function ViewFilterIcon({ id }: { id: ViewFilterId }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (id) {
    case "hoy":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M3 11h18" />
        </svg>
      );
    case "urgente":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v5" />
          <path d="M12 16h.01" />
        </svg>
      );
    case "todo":
    default:
      return (
        <svg {...common}>
          <path d="M8 6h13M8 12h13M8 18h13" />
          <path d="M3 6h.01M3 12h.01M3 18h.01" />
        </svg>
      );
  }
}

function FilterGroup({
  label,
  labelledBy,
  children,
}: {
  label: string;
  labelledBy: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 flex-1">
      <p
        id={labelledBy}
        className="mb-2 text-xs font-medium uppercase tracking-wide text-stone-500"
      >
        {label}
      </p>
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-labelledby={labelledBy}
      >
        {children}
      </div>
    </div>
  );
}

export function Filters({
  viewFilter,
  sourceFilter,
  onViewChange,
  onSourceChange,
}: FiltersProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-start sm:gap-6">
      <FilterGroup label="Vista" labelledBy="filtro-vista">
        {VIEW_FILTERS.map((filter) => {
          const isActive = filter.id === viewFilter;

          return (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onViewChange(filter.id)}
              className={filterChipClass(isActive)}
            >
              <ViewFilterIcon id={filter.id} />
              {filter.label}
            </button>
          );
        })}
      </FilterGroup>

      <div
        className="hidden h-auto w-px self-stretch bg-stone-200 sm:block"
        aria-hidden="true"
      />

      <FilterGroup label="Origen" labelledBy="filtro-origen">
        {SOURCE_FILTERS.map((filter) => {
          const isActive = filter.id === sourceFilter;

          return (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={filter.label}
              onClick={() => onSourceChange(filter.id)}
              className={filterChipClass(isActive)}
            >
              {filter.source ? (
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white ring-1 ring-stone-200">
                  <SourceIcon source={filter.source} size={16} />
                </span>
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
              )}
              {filter.label}
            </button>
          );
        })}
      </FilterGroup>
    </div>
  );
}
