import { googleRequest } from "@/lib/google/client";
import type { GoogleCalendar } from "@/types/connections";

type CalendarListResponse = {
  items?: Array<{
    id?: string;
    summary?: string;
    summaryOverride?: string;
    primary?: boolean;
    hidden?: boolean;
  }>;
  nextPageToken?: string;
};

function calendarName(item: {
  summary?: string;
  summaryOverride?: string;
  id?: string;
}): string {
  const override = item.summaryOverride?.trim();
  if (override) return override;
  const summary = item.summary?.trim();
  if (summary) return summary;
  return item.id ?? "Calendario sin nombre";
}

export async function listGoogleCalendars(): Promise<GoogleCalendar[]> {
  const calendars: GoogleCalendar[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < 10; page += 1) {
    const params = new URLSearchParams({
      maxResults: "250",
      showHidden: "false",
    });
    if (pageToken) params.set("pageToken", pageToken);

    const response = await googleRequest<CalendarListResponse>(
      `/calendar/v3/users/me/calendarList?${params.toString()}`,
    );

    for (const item of response.items ?? []) {
      if (!item.id || item.hidden) continue;
      calendars.push({
        id: item.id,
        name: calendarName(item),
        url: `https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(item.id)}`,
        primary: Boolean(item.primary),
      });
    }

    if (!response.nextPageToken) break;
    pageToken = response.nextPageToken;
  }

  return calendars.sort((a, b) => {
    if (a.primary !== b.primary) return a.primary ? -1 : 1;
    return a.name.localeCompare(b.name, "es");
  });
}
