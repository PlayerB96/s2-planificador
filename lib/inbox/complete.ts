import { readConnections } from "@/lib/connections/store";
import { markLocalCompleted } from "@/lib/inbox/local-complete";
import { completeJiraIssue } from "@/lib/jira/complete";
import { completeNotionPage } from "@/lib/notion/complete";
import type { PendingSource } from "@/types/pending";

export type CompleteInboxInput = {
  id: string;
  source: PendingSource;
  originalId: string;
};

export function isPendingSource(value: unknown): value is PendingSource {
  return value === "calendar" || value === "jira" || value === "notion";
}

export function isSafeItemId(value: string): boolean {
  return (
    value.length > 0 &&
    value.length <= 1024 &&
    !value.includes("/") &&
    !value.includes("\\")
  );
}

export async function completeInboxItem(
  input: CompleteInboxInput,
): Promise<void> {
  const store = await readConnections();

  if (input.source === "calendar") {
    await markLocalCompleted(input.id);
    return;
  }

  if (input.source === "jira") {
    if (store.jira) {
      await completeJiraIssue(input.originalId);
      return;
    }
    await markLocalCompleted(input.id);
    return;
  }

  if (store.notion) {
    await completeNotionPage(input.originalId);
    return;
  }

  await markLocalCompleted(input.id);
}
