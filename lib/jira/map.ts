import { adfToPlain } from "@/lib/jira/text";
import type { Priority, TicketItem } from "@/types/pending";

type JiraIssue = {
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
};

function mapPriority(value: string | null | undefined): Priority {
  const normalized = value?.trim().toLowerCase() ?? "";
  if (
    normalized === "highest" ||
    normalized === "blocker" ||
    normalized === "critical" ||
    normalized === "urgente" ||
    normalized === "highest priority"
  ) {
    return "urgente";
  }
  if (normalized === "high" || normalized === "alta") return "alta";
  if (
    normalized === "low" ||
    normalized === "lowest" ||
    normalized === "baja"
  ) {
    return "baja";
  }
  return "media";
}

export function mapJiraIssueToTicket(
  issue: JiraIssue,
  siteUrl: string | null,
): TicketItem | null {
  if (!issue.key || !issue.fields) return null;

  const statusCategory = issue.fields.status?.statusCategory?.key;
  if (statusCategory === "done") return null;

  const summary = issue.fields.summary?.trim() || "Ticket sin título";
  const description =
    adfToPlain(issue.fields.description) || `Ticket ${issue.key} de Jira.`;
  const dueDate = issue.fields.duedate ?? null;
  const priority = mapPriority(issue.fields.priority?.name);
  const originalUrl = siteUrl
    ? `${siteUrl}/browse/${issue.key}`
    : `https://jira.atlassian.com/browse/${issue.key}`;

  return {
    id: `jira-${issue.key}`,
    type: "ticket",
    source: "jira",
    title: `${issue.key} · ${summary}`,
    description,
    status: issue.fields.status?.name ?? "Pendiente",
    date: dueDate,
    time: null,
    priority,
    urgent: priority === "urgente" || priority === "alta",
    originalId: issue.key,
    originalUrl,
    dueDate,
  };
}
