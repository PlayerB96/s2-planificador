import { readConnections } from "@/lib/connections/store";
import { getNotionActivities } from "@/lib/notion/activities";
import type { PendingItem } from "@/types/pending";
import { getCalendarItems } from "./calendar";
import { getJiraItems } from "./jira";
import { getNotionItems } from "./notion";

/**
 * Punto único de entrada del inbox.
 *
 * Calendar y Jira siguen usando datos de ejemplo.
 * Notion usa las actividades del proyecto seleccionado cuando la cuenta está vinculada.
 */
export async function getInboxItems(): Promise<PendingItem[]> {
  const store = await readConnections();
  let notionItems = getNotionItems();

  if (store.notion) {
    if (!store.notion.selectedSource) {
      notionItems = [];
    } else {
      try {
        notionItems = await getNotionActivities();
      } catch {
        notionItems = [];
      }
    }
  }

  return [...getCalendarItems(), ...getJiraItems(), ...notionItems];
}

export function getUnifiedItems(): PendingItem[] {
  return [...getCalendarItems(), ...getJiraItems(), ...getNotionItems()];
}
