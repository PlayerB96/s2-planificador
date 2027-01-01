import { readConnections } from "@/lib/connections/store";
import { googleRequest } from "@/lib/google/client";
import { mapGoogleEventToMeeting } from "@/lib/google/map";
import type { MeetingItem } from "@/types/pending";

type EventsResponse = {
  items?: Array<{
    id?: string;
    status?: string;
    summary?: string;
    description?: string;
    htmlLink?: string;
    start?: { date?: string; dateTime?: string };
    end?: { date?: string; dateTime?: string };
    attendees?: Array<{
      displayName?: string;
      email?: string;
      self?: boolean;
      responseStatus?: string;
    }>;
    extendedProperties?: {
      private?: Record<string, string>;
    };
  }>;
  nextPageToken?: string;
};

function startOfToday(): Date {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export async function getGoogleCalendarActivities(): Promise<MeetingItem[]> {
  const store = await readConnections();
  const source = store.google?.selectedSource;
  if (!store.google || !source) return [];

  const items: MeetingItem[] = [];
  let pageToken: string | undefined;
  const timeMin = startOfToday().toISOString();
  const timeMax = addDays(startOfToday(), 30).toISOString();

  for (let page = 0; page < 5; page += 1) {
    const params = new URLSearchParams({
      singleEvents: "true",
      orderBy: "startTime",
      maxResults: "50",
      timeMin,
      timeMax,
    });
    if (pageToken) params.set("pageToken", pageToken);

    const calendarId = encodeURIComponent(source.id);
    const response = await googleRequest<EventsResponse>(
      `/calendar/v3/calendars/${calendarId}/events?${params.toString()}`,
    );

    for (const event of response.items ?? []) {
      const mapped = mapGoogleEventToMeeting(event);
      if (mapped) items.push(mapped);
    }

    if (!response.nextPageToken) break;
    pageToken = response.nextPageToken;
  }

  return items;
}
