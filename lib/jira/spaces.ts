import { readConnections } from "@/lib/connections/store";
import { jiraRequest } from "@/lib/jira/client";
import type { JiraSpace } from "@/types/connections";

type ProjectSearchResponse = {
  isLast?: boolean;
  values?: Array<{
    id?: string;
    key?: string;
    name?: string;
  }>;
};

export async function listJiraSpaces(): Promise<JiraSpace[]> {
  const store = await readConnections();
  if (!store.jira) {
    throw new Error("Jira no está vinculado.");
  }
  if (store.jira.authType === "oauth" && !store.jira.cloudId) {
    return [];
  }

  const siteUrl = store.jira.siteUrl;
  const spaces: JiraSpace[] = [];
  let startAt = 0;

  for (let page = 0; page < 10; page += 1) {
    const params = new URLSearchParams({
      startAt: String(startAt),
      maxResults: "50",
      orderBy: "name",
      action: "browse",
    });

    const response = await jiraRequest<ProjectSearchResponse>(
      `/rest/api/3/project/search?${params.toString()}`,
    );

    for (const project of response.values ?? []) {
      if (!project.id || !project.key || !project.name) continue;
      spaces.push({
        id: project.id,
        key: project.key,
        name: project.name,
        url: siteUrl ? `${siteUrl}/browse/${project.key}` : null,
      });
    }

    if (response.isLast !== false) break;
    startAt += 50;
  }

  return spaces;
}
