import { readConnections } from "@/lib/connections/store";
import { getGoogleCalendarActivities } from "@/lib/google/activities";
import { readLocalCompletedIds } from "@/lib/inbox/local-complete";
import { getJiraActivities } from "@/lib/jira/activities";
import { getNotionActivities } from "@/lib/notion/activities";
import { getTodayIso } from "@/lib/pending";
import type { PendingItem } from "@/types/pending";
import { getCalendarItems } from "./calendar";
import { getJiraItems } from "./jira";
import { getNotionItems } from "./notion";

/**
 * Punto único de entrada del inbox.
 *
 * Calendar, Notion y Jira usan las actividades del origen seleccionado
 * cuando la cuenta está vinculada. Jira muestra solo tickets del sprint
 * actual con vencimiento de hoy; Notion, solo actividades con fecha de hoy.
 */
export async function getInboxItems(): Promise<PendingItem[]> {
  const store = await readConnections();
  const today = getTodayIso();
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

  const completedIds = await readLocalCompletedIds();
  return [...calendarItems, ...jiraItems, ...notionItems].filter((item) => {
    if (completedIds.has(item.id)) return false;
    if (item.source === "jira") return item.dueDate === today;
    if (item.source === "notion") return item.date === today;
    return true;
  });
}

export function getUnifiedItems(): PendingItem[] {
  return [...getCalendarItems(), ...getJiraItems(), ...getNotionItems()];
}
