import { addDaysIso, getTodayIso } from "@/lib/pending";
import type { MeetingItem, NoteItem, TicketItem } from "@/types/pending";

/**
 * Datos de ejemplo locales.
 * Las fechas son relativas a "hoy" para que el filtro Hoy se pueda probar cualquier día.
 */
export function getMockCalendarItems(): MeetingItem[] {
  const today = getTodayIso();
  const tomorrow = addDaysIso(1);

  return [
    {
      id: "cal-standup",
      type: "reunion",
      source: "calendar",
      title: "Daily del equipo",
      description: "Sincronización corta de avances, bloqueos y foco del día.",
      status: "Confirmada",
      date: today,
      time: "09:00",
      priority: "media",
      urgent: false,
      originalId: "evt-daily-001",
      originalUrl: "https://calendar.google.com/calendar/event?eid=evt-daily-001",
      attendees: ["Ana Ruiz", "Luis Mora", "Tú"],
      hasNotionNote: true,
    },
    {
      id: "cal-cliente",
      type: "reunion",
      source: "calendar",
      title: "Revisión urgente con cliente",
      description: "Alinear el alcance del entregable de esta semana antes del cierre.",
      status: "Confirmada",
      date: today,
      time: "15:30",
      priority: "urgente",
      urgent: true,
      originalId: "evt-cliente-014",
      originalUrl: "https://calendar.google.com/calendar/event?eid=evt-cliente-014",
      attendees: ["María Soto", "Equipo producto", "Tú"],
      hasNotionNote: false,
    },
    {
      id: "cal-planning",
      type: "reunion",
      source: "calendar",
      title: "Planificación de sprint",
      description: "Revisar capacidad, priorizar tickets y cerrar el objetivo del sprint.",
      status: "Pendiente",
      date: tomorrow,
      time: "10:00",
      priority: "alta",
      urgent: true,
      originalId: "evt-planning-022",
      originalUrl: "https://calendar.google.com/calendar/event?eid=evt-planning-022",
      attendees: ["Ana Ruiz", "Luis Mora", "Carla Díaz", "Tú"],
      hasNotionNote: true,
    },
  ];
}

export function getMockJiraItems(): TicketItem[] {
  const today = getTodayIso();
  const tomorrow = addDaysIso(1);

  return [
    {
      id: "jira-proj-12",
      type: "ticket",
      source: "jira",
      title: "PROJ-12 · Error de login en producción",
      description: "Algunos usuarios no pueden iniciar sesión después del último despliegue.",
      status: "En curso",
      date: today,
      time: null,
      priority: "urgente",
      urgent: true,
      originalId: "PROJ-12",
      originalUrl: "https://example.atlassian.net/browse/PROJ-12",
      dueDate: today,
    },
    {
      id: "jira-proj-18",
      type: "ticket",
      source: "jira",
      title: "PROJ-18 · Documentar API de pendientes",
      description: "Completar ejemplos de request/response y publicar la guía interna.",
      status: "Por hacer",
      date: tomorrow,
      time: null,
      priority: "media",
      urgent: false,
      originalId: "PROJ-18",
      originalUrl: "https://example.atlassian.net/browse/PROJ-18",
      dueDate: tomorrow,
    },
    {
      id: "jira-proj-21",
      type: "ticket",
      source: "jira",
      title: "PROJ-21 · Reducir deuda técnica del inbox",
      description: "Separar adaptadores de fuente y dejar tests de mapeo para más adelante.",
      status: "Backlog",
      date: null,
      time: null,
      priority: "baja",
      urgent: false,
      originalId: "PROJ-21",
      originalUrl: "https://example.atlassian.net/browse/PROJ-21",
      dueDate: null,
    },
    {
      id: "jira-proj-09",
      type: "ticket",
      source: "jira",
      title: "PROJ-09 · Revisar textos de la pantalla principal",
      description: "Pasar el copy a español y comprobar estados vacíos de los filtros.",
      status: "En revisión",
      date: today,
      time: null,
      priority: "media",
      urgent: false,
      originalId: "PROJ-09",
      originalUrl: "https://example.atlassian.net/browse/PROJ-09",
      dueDate: today,
    },
  ];
}

export function getMockNotionItems(): NoteItem[] {
  const today = getTodayIso();
  const tomorrow = addDaysIso(1);

  return [
    {
      id: "notion-standup",
      type: "nota",
      source: "notion",
      title: "Notas del daily",
      description: "Acuerdos del daily: cerrar el error de login y preparar la revisión con cliente.",
      status: "Activa",
      date: today,
      time: null,
      priority: "media",
      urgent: false,
      originalId: "nota-daily-88",
      originalUrl: "https://www.notion.so/ejemplo/notas-del-daily-88",
      originPage: "Reuniones / Daily del equipo",
      linkedTicketId: "PROJ-12",
      linkedMeetingId: "evt-daily-001",
    },
    {
      id: "notion-ideas",
      type: "nota",
      source: "notion",
      title: "Ideas sueltas para el inbox",
      description: "Lista rápida de mejoras: avisos, agrupación por fuente y vista semanal.",
      status: "Borrador",
      date: null,
      time: null,
      priority: "urgente",
      urgent: true,
      originalId: "nota-ideas-03",
      originalUrl: "https://www.notion.so/ejemplo/ideas-inbox-03",
      originPage: "Personal / Capturas",
      linkedTicketId: null,
      linkedMeetingId: null,
    },
    {
      id: "notion-docs",
      type: "nota",
      source: "notion",
      title: "Checklist de documentación API",
      description: "Puntos pendientes para cerrar PROJ-18: autenticación, errores y ejemplos.",
      status: "En curso",
      date: tomorrow,
      time: null,
      priority: "alta",
      urgent: true,
      originalId: "nota-docs-41",
      originalUrl: "https://www.notion.so/ejemplo/checklist-api-41",
      originPage: "Producto / Documentación",
      linkedTicketId: "PROJ-18",
      linkedMeetingId: null,
    },
  ];
}
