"use client";

import { useMemo, useState } from "react";
import { DetailPanel } from "@/components/DetailPanel";
import { Filters } from "@/components/Filters";
import { Header } from "@/components/Header";
import { PendingList } from "@/components/PendingList";
import { Summary } from "@/components/Summary";
import {
  countByType,
  filterAndSort,
  formatTodayLabel,
} from "@/lib/pending";
import type { PublicConnectionsStatus } from "@/types/connections";
import type { FilterId, PendingItem } from "@/types/pending";

type InboxAppProps = {
  initialItems: PendingItem[];
  initialConnections: PublicConnectionsStatus;
};

export function InboxApp({ initialItems, initialConnections }: InboxAppProps) {
  const [filter, setFilter] = useState<FilterId>("todo");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [items, setItems] = useState<PendingItem[]>(initialItems);
  const [connections, setConnections] =
    useState<PublicConnectionsStatus>(initialConnections);
  const [refreshing, setRefreshing] = useState(false);

  const visibleItems = useMemo(
    () => filterAndSort(items, filter),
    [items, filter],
  );
  const selectedItem =
    visibleItems.find((item) => item.id === selectedId) ?? null;
  const summary = countByType(visibleItems);
  const notionSource = connections.notion.selectedSource;

  async function handleRefresh() {
    setRefreshing(true);
    try {
      const response = await fetch("/api/inbox");
      const payload = (await response.json()) as {
        items?: PendingItem[];
        connections?: PublicConnectionsStatus;
      };
      if (payload.items) setItems(payload.items);
      if (payload.connections) setConnections(payload.connections);
    } finally {
      setRefreshing(false);
    }
  }

  function handleFilterChange(nextFilter: FilterId) {
    setFilter(nextFilter);
    setSelectedId(null);
  }

  return (
    <div className="min-h-full bg-stone-50">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <Header todayLabel={formatTodayLabel()} onRefresh={handleRefresh} />
        {notionSource ? (
          <p className="rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700">
            Actividades de Notion: {notionSource.name}
            {refreshing ? " · actualizando..." : ""}
          </p>
        ) : (
          <p className="rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700">
            {connections.notion.connected
              ? "Notion está vinculado. Elige un proyecto en Cuentas para ver sus actividades."
              : "Vincula Notion en Cuentas para mostrar las actividades de uno de tus proyectos."}
          </p>
        )}
        <Summary summary={summary} />
        <Filters activeFilter={filter} onChange={handleFilterChange} />

        <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
          <PendingList
            items={visibleItems}
            selectedId={selectedId}
            onSelect={(item) => setSelectedId(item.id)}
          />
          <DetailPanel item={selectedItem} onClose={() => setSelectedId(null)} />
        </section>
      </main>
    </div>
  );
}
