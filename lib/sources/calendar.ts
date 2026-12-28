import { getMockCalendarItems } from "@/data/mock";
import type { MeetingItem } from "@/types/pending";

/**
 * Fuente de Google Calendar.
 *
 * TODO: conectar el MCP de Google Calendar.
 * Cuando exista la integración real:
 * 1. Pedir los eventos del usuario al MCP (sin hardcodear claves ni tokens).
 * 2. Mapear cada evento a MeetingItem (título, hora, asistentes, enlace original).
 * 3. Devolver esa lista en lugar de los datos mock.
 */
export function getCalendarItems(): MeetingItem[] {
  return getMockCalendarItems();
}
