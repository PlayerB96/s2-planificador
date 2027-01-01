import { getMockJiraItems } from "@/data/mock";
import { getTodayIso } from "@/lib/pending";
import type { TicketItem } from "@/types/pending";

/**
 * Fuente de Jira de ejemplo.
 * Los tickets reales se leen en `getJiraActivities` cuando hay una cuenta
 * vinculada y un espacio seleccionado.
 */
export function getJiraItems(): TicketItem[] {
  const today = getTodayIso();
  return getMockJiraItems().filter((item) => item.dueDate === today);
}
