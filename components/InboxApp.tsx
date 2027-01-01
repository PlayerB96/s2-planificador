"use client";

import { useCallback, useMemo, useState } from "react";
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
  const [panelOpen, setPanelOpen] = useState(false);
  const [items, setItems] = useState<PendingItem[]>(initialItems);
  const [connections, setConnections] =
    useState<PublicConnectionsStatus>(initialConnections);
  const [refreshing, setRefreshing] = useState(false);

  const visibleItems = useMemo(
    () => filterAndSort(items, filter),
    [items, filter],
  );
  const selectedItem =
    items.find((item) => item.id === selectedId) ?? null;
  const summary = countByType(visibleItems);
  const notionSource = connections.notion.selectedSource;
  const jiraSource = connections.jira.selectedSource;
  const calendarSource = connections.google.selectedSource;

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

  const handleClosePanel = useCallback(() => {
    setPanelOpen(false);
  }, []);

  function handleFilterChange(nextFilter: FilterId) {
    setFilter(nextFilter);
    setPanelOpen(false);
    setSelectedId(null);
  }

  function handleSelect(item: PendingItem) {
    setSelectedId(item.id);
    setPanelOpen(true);
  }

  return (
    <div className="min-h-full bg-stone-50">
      <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10">
        <Header todayLabel={formatTodayLabel()} onRefresh={handleRefresh} />
        {calendarSource ? (
          <p className="rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700">
            Reuniones de Calendar: {calendarSource.name}
            {refreshing ? " · actualizando..." : ""}
          </p>
        ) : (
          <p className="rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700">
            {connections.google.connected
              ? "Google Calendar está vinculado. Elige un calendario en Cuentas para ver tus reuniones."
              : "Vincula Google Calendar en Cuentas para mostrar las reuniones de uno de tus calendarios."}
          </p>
        )}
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
        {jiraSource ? (
          <p className="rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700">
            Tickets de Jira: {jiraSource.name}
            {refreshing ? " · actualizando..." : ""}
          </p>
        ) : (
          <p className="rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700">
            {connections.jira.connected
              ? "Jira está vinculado. Elige un espacio en Cuentas para ver tus tickets."
              : "Vincula Jira en Cuentas para mostrar los tickets de uno de tus espacios."}
          </p>
        )}
        <Summary summary={summary} />
        <Filters activeFilter={filter} onChange={handleFilterChange} />
        <PendingList
          items={visibleItems}
          selectedId={panelOpen ? selectedId : null}
          onSelect={handleSelect}
        />
      </main>
      <DetailPanel
        item={selectedItem}
        open={panelOpen && selectedItem !== null}
        onClose={handleClosePanel}
      />
    </div>
  );
}
