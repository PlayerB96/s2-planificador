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
import type {
  PendingItem,
  SourceFilterId,
  ViewFilterId,
} from "@/types/pending";

type InboxAppProps = {
  initialItems: PendingItem[];
  initialConnections: PublicConnectionsStatus;
};

const STATUS_BAR_CLASS =
  "rounded-md border border-stone-200 bg-white px-3 py-1.5 text-sm leading-5 text-stone-700";

export function InboxApp({ initialItems, initialConnections }: InboxAppProps) {
  const [viewFilter, setViewFilter] = useState<ViewFilterId>("todo");
  const [sourceFilter, setSourceFilter] = useState<SourceFilterId>("todas");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [items, setItems] = useState<PendingItem[]>(initialItems);
  const [connections, setConnections] =
    useState<PublicConnectionsStatus>(initialConnections);
  const [refreshing, setRefreshing] = useState(false);

  const visibleItems = useMemo(
    () => filterAndSort(items, { view: viewFilter, source: sourceFilter }),
    [items, viewFilter, sourceFilter],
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

  function closePanel() {
    setPanelOpen(false);
    setSelectedId(null);
  }

  function handleViewFilterChange(nextFilter: ViewFilterId) {
    setViewFilter(nextFilter);
    closePanel();
  }

  function handleSourceFilterChange(nextFilter: SourceFilterId) {
    setSourceFilter(nextFilter);
    closePanel();
  }

  function handleSelect(item: PendingItem) {
    setSelectedId(item.id);
    setPanelOpen(true);
  }

  async function handleComplete(item: PendingItem) {
    const response = await fetch("/api/inbox/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        source: item.source,
        originalId: item.originalId,
      }),
    });
    const payload = (await response.json()) as {
      items?: PendingItem[];
      error?: string;
    };
    if (!response.ok) {
      throw new Error(
        payload.error ?? "No se pudo marcar la actividad como completada.",
      );
    }
    if (payload.items) {
      setItems(payload.items);
    } else {
      setItems((current) => current.filter((entry) => entry.id !== item.id));
    }
    closePanel();
  }

  return (
    <div className="min-h-full bg-stone-50">
      <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10">
        <Header todayLabel={formatTodayLabel()} onRefresh={handleRefresh} />
        <div className="flex flex-col gap-1.5">
          {calendarSource ? (
            <p className={STATUS_BAR_CLASS}>
              Reuniones de Calendar: {calendarSource.name}
              {refreshing ? " · actualizando..." : ""}
            </p>
          ) : (
            <p className={STATUS_BAR_CLASS}>
              {connections.google.connected
                ? "Google Calendar está vinculado. Elige un calendario en Cuentas para ver tus reuniones."
                : "Vincula Google Calendar en Cuentas para mostrar las reuniones de uno de tus calendarios."}
            </p>
          )}
          {notionSource ? (
            <p className={STATUS_BAR_CLASS}>
              Actividades de Notion de hoy: {notionSource.name}
              {refreshing ? " · actualizando..." : ""}
            </p>
          ) : (
            <p className={STATUS_BAR_CLASS}>
              {connections.notion.connected
                ? "Notion está vinculado. Elige un proyecto en Cuentas para ver sus actividades."
                : "Vincula Notion en Cuentas para mostrar las actividades de uno de tus proyectos."}
            </p>
          )}
          {jiraSource ? (
            <p className={STATUS_BAR_CLASS}>
              Tickets de Jira de hoy: {jiraSource.name}
              {refreshing ? " · actualizando..." : ""}
            </p>
          ) : (
            <p className={STATUS_BAR_CLASS}>
              {connections.jira.connected
                ? "Jira está vinculado. Elige un espacio en Cuentas para ver tus tickets."
                : "Vincula Jira en Cuentas para mostrar los tickets de uno de tus espacios."}
            </p>
          )}
          <Summary summary={summary} />
        </div>
        <Filters
          viewFilter={viewFilter}
          sourceFilter={sourceFilter}
          onViewChange={handleViewFilterChange}
          onSourceChange={handleSourceFilterChange}
        />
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
        onComplete={handleComplete}
      />
    </div>
  );
}
