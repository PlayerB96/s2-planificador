import { notionPageUrl, richTextToPlain } from "@/lib/notion/text";
import type { NoteItem, Priority } from "@/types/pending";

type NotionProperty = {
  type?: string;
  title?: unknown;
  rich_text?: unknown;
  date?: { start?: string | null } | null;
  status?: { name?: string } | null;
  select?: { name?: string } | null;
  checkbox?: boolean;
};

type NotionPage = {
  id?: string;
  url?: string;
  properties?: Record<string, NotionProperty>;
};

export const COMPLETED_STATUS = /^(hecho|done|completad[oa]|cerrad[oa]|archivado)$/i;

export function findNotionPropertyEntry(
  properties: Record<string, NotionProperty>,
  names: string[],
  types: string[],
): [string, NotionProperty] | null {
  for (const name of names) {
    const match = Object.entries(properties).find(
      ([key]) => key.toLowerCase() === name.toLowerCase(),
    );
    if (match) return match;
  }

  for (const entry of Object.entries(properties)) {
    if (entry[1].type && types.includes(entry[1].type)) return entry;
  }

  return null;
}

function findProperty(
  properties: Record<string, NotionProperty>,
  names: string[],
  types: string[],
): NotionProperty | null {
  return findNotionPropertyEntry(properties, names, types)?.[1] ?? null;
}

function optionName(property: NotionProperty | null): string | null {
  if (!property) return null;
  if (property.type === "status") return property.status?.name ?? null;
  if (property.type === "select") return property.select?.name ?? null;
  if (property.type === "checkbox") {
    return property.checkbox ? "Hecho" : "Por hacer";
  }
  return null;
}

function mapPriority(value: string | null): Priority {
  const normalized = value?.trim().toLowerCase() ?? "";
  if (normalized === "urgente" || normalized === "urgent") return "urgente";
  if (normalized === "alta" || normalized === "high") return "alta";
  if (normalized === "baja" || normalized === "low") return "baja";
  return "media";
}

function splitDate(start: string | null | undefined): {
  date: string | null;
  time: string | null;
} {
  if (!start) return { date: null, time: null };
  const [datePart, timePart] = start.split("T");
  if (!datePart) return { date: null, time: null };
  const time = timePart ? timePart.slice(0, 5) : null;
  return { date: datePart, time };
}

export function mapNotionPageToNote(
  page: NotionPage,
  originPage: string,
): NoteItem | null {
  if (!page.id || !page.properties) return null;

  const titleProperty = findProperty(page.properties, ["Actividad", "Nombre", "Name"], ["title"]);
  const title = richTextToPlain(titleProperty?.title) || "Actividad sin título";

  const statusProperty = findProperty(
    page.properties,
    ["Estado", "Status"],
    ["status", "select", "checkbox"],
  );
  const status = optionName(statusProperty) ?? "Activa";
  if (COMPLETED_STATUS.test(status)) return null;

  const dateProperty = findProperty(
    page.properties,
    ["Fecha", "Date", "Due", "Vencimiento"],
    ["date"],
  );
  const { date, time } = splitDate(dateProperty?.date?.start);

  const priorityProperty = findProperty(
    page.properties,
    ["Prioridad", "Priority"],
    ["select"],
  );
  const priority = mapPriority(optionName(priorityProperty));

  const notesProperty = findProperty(
    page.properties,
    ["Notas", "Descripción", "Descripcion", "Description"],
    ["rich_text"],
  );
  const description =
    richTextToPlain(notesProperty?.rich_text) ||
    `Actividad de ${originPage}.`;

  return {
    id: `notion-${page.id}`,
    type: "nota",
    source: "notion",
    title,
    description,
    status,
    date,
    time,
    priority,
    urgent: priority === "urgente" || priority === "alta",
    originalId: page.id,
    originalUrl: notionPageUrl(page.id, page.url),
    originPage,
    linkedTicketId: null,
    linkedMeetingId: null,
  };
}

export function collectFilterProperties(
  properties: Record<string, { type?: string }>,
): string[] {
  return Object.keys(properties);
}

export function findNotionDatePropertyName(
  properties: Record<string, { type?: string }>,
): string | null {
  const names = ["Fecha", "Date", "Due", "Vencimiento"];
  for (const name of names) {
    const match = Object.keys(properties).find(
      (key) => key.toLowerCase() === name.toLowerCase(),
    );
    if (match && properties[match]?.type === "date") return match;
  }

  return (
    Object.entries(properties).find(([, property]) => property.type === "date")?.[0] ??
    null
  );
}
