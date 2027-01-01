import { getMockCalendarItems } from "@/data/mock";
import type { MeetingItem } from "@/types/pending";

/**
 * Fuente de Google Calendar de ejemplo.
 * Los eventos reales se leen en `getGoogleCalendarActivities` cuando hay
 * una cuenta vinculada y un calendario seleccionado.
 */
export function getCalendarItems(): MeetingItem[] {
  return getMockCalendarItems();
}
