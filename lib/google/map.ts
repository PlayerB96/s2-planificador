import { toIsoDate } from "@/lib/pending";
import type { MeetingItem } from "@/types/pending";

type GoogleEventDate = {
  date?: string;
  dateTime?: string;
};

type GoogleEvent = {
  id?: string;
  status?: string;
  summary?: string;
  description?: string;
  htmlLink?: string;
  start?: GoogleEventDate;
  end?: GoogleEventDate;
  attendees?: Array<{
    displayName?: string;
    email?: string;
    self?: boolean;
    responseStatus?: string;
  }>;
  extendedProperties?: {
    private?: Record<string, string>;
  };
};

export const GOOGLE_COMPLETED_PROPERTY = "plannerCompleted";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function splitStart(start: GoogleEventDate | undefined): {
  date: string | null;
  time: string | null;
} {
  if (start?.dateTime) {
    const parsed = new Date(start.dateTime);
    if (Number.isNaN(parsed.getTime())) {
      return { date: null, time: null };
    }
    return {
      date: toIsoDate(parsed),
      time: `${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`,
    };
  }

  if (start?.date) {
    return { date: start.date, time: null };
  }

  return { date: null, time: null };
}

function attendeeLabel(attendee: {
  displayName?: string;
  email?: string;
  self?: boolean;
}): string | null {
  if (attendee.self) return "Tú";
  const name = attendee.displayName?.trim();
  if (name) return name;
  const email = attendee.email?.trim();
  return email || null;
}

function eventStatus(value: string | undefined): string {
  if (value === "tentative") return "Tentativa";
  if (value === "cancelled") return "Cancelada";
  return "Confirmada";
}

export function mapGoogleEventToMeeting(
  event: GoogleEvent,
): MeetingItem | null {
  if (!event.id || event.status === "cancelled") return null;
  if (event.extendedProperties?.private?.[GOOGLE_COMPLETED_PROPERTY] === "true") {
    return null;
  }

  const { date, time } = splitStart(event.start);
  const attendees = (event.attendees ?? [])
    .filter((attendee) => attendee.responseStatus !== "declined")
    .map(attendeeLabel)
    .filter((label): label is string => Boolean(label));

  const title = event.summary?.trim() || "Evento sin título";
  const description =
    event.description?.trim() || "Evento de Google Calendar.";

  return {
    id: `cal-${event.id}`,
    type: "reunion",
    source: "calendar",
    title,
    description,
    status: eventStatus(event.status),
    date,
    time,
    priority: "media",
    urgent: false,
    originalId: event.id,
    originalUrl:
      event.htmlLink ??
      `https://calendar.google.com/calendar/event?eid=${encodeURIComponent(event.id)}`,
    attendees,
    hasNotionNote: false,
  };
}
