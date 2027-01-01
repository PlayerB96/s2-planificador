import { getMockJiraItems } from "@/data/mock";
import type { TicketItem } from "@/types/pending";

/**
 * Fuente de Jira de ejemplo.
 * Los tickets reales se leen en `getJiraActivities` cuando hay una cuenta
 * vinculada y un espacio seleccionado.
 */
export function getJiraItems(): TicketItem[] {
  return getMockJiraItems();
}
