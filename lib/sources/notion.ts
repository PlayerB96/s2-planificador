import { getMockNotionItems } from "@/data/mock";
import { getTodayIso } from "@/lib/pending";
import type { NoteItem } from "@/types/pending";

/**
 * Fuente de Notion de ejemplo.
 * Las actividades reales se leen en `getNotionActivities` cuando hay una cuenta
 * vinculada y un proyecto seleccionado.
 */
export function getNotionItems(): NoteItem[] {
  const today = getTodayIso();
  return getMockNotionItems().filter((item) => item.date === today);
}
