export type PendingType = "reunion" | "ticket" | "nota";

export type PendingSource = "calendar" | "jira" | "notion";

export type Priority = "urgente" | "alta" | "media" | "baja";

export type FilterId =
  | "todo"
  | "hoy"
  | "urgente"
  | "reuniones"
  | "jira"
  | "notion";

interface PendingBase {
  id: string;
  type: PendingType;
  source: PendingSource;
  title: string;
  description: string;
  status: string;
  /** Fecha ISO `YYYY-MM-DD`, o `null` si no tiene fecha. */
  date: string | null;
  /** Hora `HH:mm`, o `null` si no tiene hora. */
  time: string | null;
  priority: Priority;
  urgent: boolean;
  originalId: string;
  originalUrl: string;
}

export interface MeetingItem extends PendingBase {
  type: "reunion";
  source: "calendar";
  attendees: string[];
  hasNotionNote: boolean;
}

export interface TicketItem extends PendingBase {
  type: "ticket";
  source: "jira";
  dueDate: string | null;
}

export interface NoteItem extends PendingBase {
  type: "nota";
  source: "notion";
  originPage: string;
  linkedTicketId: string | null;
  linkedMeetingId: string | null;
}

export type PendingItem = MeetingItem | TicketItem | NoteItem;

export interface PendingSummary {
  meetings: number;
  tickets: number;
  notes: number;
}
