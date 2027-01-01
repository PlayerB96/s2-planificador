import { readConnections } from "@/lib/connections/store";
import { notionRequest } from "@/lib/notion/client";
import {
  collectFilterProperties,
  findNotionDatePropertyName,
  mapNotionPageToNote,
} from "@/lib/notion/map";
import { getTodayIso } from "@/lib/pending";
import type { NoteItem } from "@/types/pending";

type DataSourceResponse = {
  properties?: Record<string, { type?: string }>;
};

type QueryResponse = {
  results?: Array<{
    object?: string;
    id?: string;
    url?: string;
    properties?: Record<string, { type?: string }>;
  }>;
  has_more?: boolean;
  next_cursor?: string | null;
};

export async function getNotionActivities(): Promise<NoteItem[]> {
  const store = await readConnections();
  const source = store.notion?.selectedSource;
  if (!store.notion || !source) return [];

  const dataSource = await notionRequest<DataSourceResponse>(
    `/data_sources/${source.id}`,
  );
  const properties = dataSource.properties ?? {};
  const datePropertyName = findNotionDatePropertyName(properties);
  if (!datePropertyName) return [];

  const propertyNames = collectFilterProperties(properties);
  const query = new URLSearchParams();
  for (const name of propertyNames) {
    query.append("filter_properties", name);
  }

  const today = getTodayIso();
  const items: NoteItem[] = [];
  let cursor: string | undefined;

  for (let page = 0; page < 5; page += 1) {
    const body: Record<string, unknown> = {
      page_size: 100,
      result_type: "page",
      filter: {
        property: datePropertyName,
        date: { equals: today },
      },
    };
    if (cursor) body.start_cursor = cursor;

    const suffix = query.size > 0 ? `?${query.toString()}` : "";
    const response = await notionRequest<QueryResponse>(
      `/data_sources/${source.id}/query${suffix}`,
      {
        method: "POST",
        body: JSON.stringify(body),
      },
    );

    for (const result of response.results ?? []) {
      if (result.object && result.object !== "page") continue;
      const mapped = mapNotionPageToNote(result, source.name);
      if (mapped?.date === today) items.push(mapped);
    }

    if (!response.has_more || !response.next_cursor) break;
    cursor = response.next_cursor;
  }

  return items;
}
