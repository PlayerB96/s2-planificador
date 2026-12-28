import { notionRequest } from "@/lib/notion/client";
import { notionPageUrl, richTextToPlain } from "@/lib/notion/text";
import type { NotionProject } from "@/types/connections";

type SearchResult = {
  object?: string;
  id?: string;
  url?: string;
  title?: unknown;
  name?: string;
};

type SearchResponse = {
  results?: SearchResult[];
  has_more?: boolean;
  next_cursor?: string | null;
};

function projectName(result: SearchResult): string {
  const fromTitle = richTextToPlain(result.title);
  if (fromTitle) return fromTitle;
  if (typeof result.name === "string" && result.name.trim()) {
    return result.name.trim();
  }
  return "Proyecto sin título";
}

export async function listNotionProjects(): Promise<NotionProject[]> {
  const projects: NotionProject[] = [];
  let cursor: string | undefined;

  for (let page = 0; page < 5; page += 1) {
    const body: Record<string, unknown> = {
      filter: { property: "object", value: "data_source" },
      page_size: 100,
      sort: { timestamp: "last_edited_time", direction: "descending" },
    };
    if (cursor) body.start_cursor = cursor;

    const response = await notionRequest<SearchResponse>("/search", {
      method: "POST",
      body: JSON.stringify(body),
    });

    for (const result of response.results ?? []) {
      if (!result.id) continue;
      projects.push({
        id: result.id,
        name: projectName(result),
        url: result.url ? notionPageUrl(result.id, result.url) : null,
      });
    }

    if (!response.has_more || !response.next_cursor) break;
    cursor = response.next_cursor;
  }

  return projects;
}
