import { getMockJiraItems } from "@/data/mock";
import type { TicketItem } from "@/types/pending";

/**
 * Fuente de Jira.
 *
 * TODO: conectar el MCP de Jira.
 * Cuando exista la integración real:
 * 1. Pedir los tickets asignados o pendientes al MCP (sin hardcodear claves ni tokens).
 * 2. Mapear cada ticket a TicketItem (prioridad, estado, fecha y enlace original).
 * 3. Devolver esa lista en lugar de los datos mock.
 */
export function getJiraItems(): TicketItem[] {
  return getMockJiraItems();
}
