import { readConnections } from "@/lib/connections/store";
import { jiraRequest } from "@/lib/jira/client";
import { mapJiraIssueToTicket } from "@/lib/jira/map";
import { getTodayIso } from "@/lib/pending";
import type { TicketItem } from "@/types/pending";

type SearchResponse = {
  issues?: Array<{
    id?: string;
    key?: string;
    fields?: {
      summary?: string;
      description?: unknown;
      status?: {
        name?: string;
        statusCategory?: { key?: string };
      };
      priority?: { name?: string } | null;
      duedate?: string | null;
    };
  }>;
  nextPageToken?: string;
  isLast?: boolean;
};

export async function getJiraActivities(): Promise<TicketItem[]> {
  const store = await readConnections();
  const source = store.jira?.selectedSource;
  if (!store.jira || !source) return [];

  const today = getTodayIso();
  const items: TicketItem[] = [];
  let nextPageToken: string | undefined;

  for (let page = 0; page < 5; page += 1) {
    const body: Record<string, unknown> = {
      jql: `project = ${source.id} AND assignee = currentUser() AND statusCategory != Done AND sprint in openSprints() AND duedate = "${today}" ORDER BY duedate ASC, updated DESC`,
      fields: ["summary", "description", "status", "priority", "duedate"],
      maxResults: 50,
    };
    if (nextPageToken) body.nextPageToken = nextPageToken;

    const response = await jiraRequest<SearchResponse>("/rest/api/3/search/jql", {
      method: "POST",
      body: JSON.stringify(body),
    });

    for (const issue of response.issues ?? []) {
      const mapped = mapJiraIssueToTicket(issue, store.jira.siteUrl);
      if (mapped?.dueDate === today) items.push(mapped);
    }

    if (response.isLast !== false || !response.nextPageToken) break;
    nextPageToken = response.nextPageToken;
  }

  return items;
}
