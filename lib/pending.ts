import type {
  InboxFilters,
  PendingItem,
  PendingSource,
  PendingSummary,
  PendingType,
  Priority,
  SourceFilterId,
  ViewFilterId,
} from "@/types/pending";

export const VIEW_FILTERS: { id: ViewFilterId; label: string }[] = [
  { id: "todo", label: "Todo" },
  { id: "hoy", label: "Hoy" },
  { id: "urgente", label: "Urgente" },
];

export const SOURCE_FILTERS: {
  id: SourceFilterId;
  label: string;
  source: PendingSource | null;
}[] = [
  { id: "todas", label: "Todas", source: null },
  { id: "reuniones", label: "Google Calendar", source: "calendar" },
  { id: "jira", label: "Jira", source: "jira" },
  { id: "notion", label: "Notion", source: "notion" },
];

const TYPE_LABELS: Record<PendingType, string> = {
  reunion: "Reunión",
  ticket: "Ticket",
  nota: "Nota",
};

const SOURCE_LABELS: Record<PendingSource, string> = {
  calendar: "Google Calendar",
  jira: "Jira",
  notion: "Notion",
};

const PRIORITY_LABELS: Record<Priority, string> = {
  urgente: "Urgente",
  alta: "Alta",
  media: "Media",
  baja: "Baja",
};

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayIso(now = new Date()): string {
  return toIsoDate(now);
}

export function addDaysIso(days: number, now = new Date()): string {
  const next = new Date(now);
  next.setDate(next.getDate() + days);
  return toIsoDate(next);
}

export function formatTodayLabel(now = new Date()): string {
  const formatted = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function typeLabel(type: PendingType): string {
  return TYPE_LABELS[type];
}

export function sourceLabel(source: PendingSource): string {
  return SOURCE_LABELS[source];
}

export function priorityLabel(priority: Priority): string {
  return PRIORITY_LABELS[priority];
}

function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
  }).format(new Date(year, month - 1, day));
}

export function formatWhen(item: PendingItem, today = getTodayIso()): string {
  if (!item.date && !item.time) {
    return "Sin fecha";
  }

  const tomorrow = addDaysIso(1);
  let dateLabel = "";

  if (item.date) {
    if (item.date === today) {
      dateLabel = "Hoy";
    } else if (item.date === tomorrow) {
      dateLabel = "Mañana";
    } else {
      dateLabel = formatShortDate(item.date);
    }
  }

  if (item.time && dateLabel) {
    return `${dateLabel}, ${item.time}`;
  }

  if (item.time) {
    return item.time;
  }

  return dateLabel || "Sin fecha";
}

export function formatFullWhen(item: PendingItem): string {
  if (!item.date && !item.time) {
    return "Sin fecha";
  }

  if (item.date && item.time) {
    const [year, month, day] = item.date.split("-").map(Number);
    const dateLabel = new Intl.DateTimeFormat("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date(year, month - 1, day));
    return `${dateLabel}, ${item.time}`;
  }

  if (item.date) {
    const [year, month, day] = item.date.split("-").map(Number);
    return new Intl.DateTimeFormat("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(year, month - 1, day));
  }

  return item.time ?? "Sin fecha";
}

function matchesView(
  item: PendingItem,
  view: ViewFilterId,
  today: string,
): boolean {
  switch (view) {
    case "hoy":
      return item.date === today;
    case "urgente":
      return item.urgent;
    case "todo":
    default:
      return true;
  }
}

function matchesSource(item: PendingItem, source: SourceFilterId): boolean {
  switch (source) {
    case "reuniones":
      return item.source === "calendar";
    case "jira":
      return item.source === "jira";
    case "notion":
      return item.source === "notion";
    case "todas":
    default:
      return true;
  }
}

export function filterItems(
  items: PendingItem[],
  filters: InboxFilters,
  today = getTodayIso(),
): PendingItem[] {
  return items.filter(
    (item) =>
      matchesView(item, filters.view, today) &&
      matchesSource(item, filters.source),
  );
}

function compareNullableDate(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a.localeCompare(b);
}

export function sortItems(items: PendingItem[]): PendingItem[] {
  return [...items].sort((a, b) => {
    const aHasTime = Boolean(a.time);
    const bHasTime = Boolean(b.time);

    if (aHasTime !== bHasTime) {
      return aHasTime ? -1 : 1;
    }

    if (aHasTime && bHasTime) {
      const byDate = compareNullableDate(a.date, b.date);
      if (byDate !== 0) return byDate;
      return (a.time ?? "").localeCompare(b.time ?? "");
    }

    const byDate = compareNullableDate(a.date, b.date);
    if (byDate !== 0) return byDate;
    return a.title.localeCompare(b.title, "es");
  });
}

export function filterAndSort(
  items: PendingItem[],
  filters: InboxFilters,
  today = getTodayIso(),
): PendingItem[] {
  return sortItems(filterItems(items, filters, today));
}

export function countByType(items: PendingItem[]): PendingSummary {
  return items.reduce<PendingSummary>(
    (summary, item) => {
      if (item.type === "reunion") summary.meetings += 1;
      if (item.type === "ticket") summary.tickets += 1;
      if (item.type === "nota") summary.notes += 1;
      return summary;
    },
    { meetings: 0, tickets: 0, notes: 0 },
  );
}

export function formatSummary(summary: PendingSummary): string {
  return `${summary.meetings} reuniones · ${summary.tickets} tickets · ${summary.notes} notas`;
}
