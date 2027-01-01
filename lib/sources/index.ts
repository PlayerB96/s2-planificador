import { readConnections } from "@/lib/connections/store";
import { getGoogleCalendarActivities } from "@/lib/google/activities";
import { getJiraActivities } from "@/lib/jira/activities";
import { getNotionActivities } from "@/lib/notion/activities";
import type { PendingItem } from "@/types/pending";
import { getCalendarItems } from "./calendar";
import { getJiraItems } from "./jira";
import { getNotionItems } from "./notion";

/**
 * Punto único de entrada del inbox.
 *
 * Calendar, Notion y Jira usan las actividades del origen seleccionado
 * cuando la cuenta está vinculada.
 */
export async function getInboxItems(): Promise<PendingItem[]> {
  const store = await readConnections();
  let calendarItems = getCalendarItems();
  let notionItems = getNotionItems();
  let jiraItems = getJiraItems();

  if (store.google) {
    if (!store.google.selectedSource) {
      calendarItems = [];
    } else {
      try {
        calendarItems = await getGoogleCalendarActivities();
      } catch {
        calendarItems = [];
      }
    }
  }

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

  if (store.jira) {
    if (!store.jira.selectedSource) {
      jiraItems = [];
    } else {
      try {
        jiraItems = await getJiraActivities();
      } catch {
        jiraItems = [];
      }
    }
  }

  return [...calendarItems, ...jiraItems, ...notionItems];
}

export function getUnifiedItems(): PendingItem[] {
  return [...getCalendarItems(), ...getJiraItems(), ...getNotionItems()];
}
