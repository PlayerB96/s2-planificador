import { jiraRequest, JiraApiError } from "@/lib/jira/client";

type Transition = {
  id?: string;
  name?: string;
  to?: {
    name?: string;
    statusCategory?: { key?: string };
  };
};

type TransitionsResponse = {
  transitions?: Transition[];
};

const DONE_CATEGORY = /^(done|completed)$/i;
const DONE_NAME = /(done|hecho|complet|cerrad|close|listo)/i;

function isDoneTransition(transition: Transition): boolean {
  const category = transition.to?.statusCategory?.key ?? "";
  return DONE_CATEGORY.test(category);
}

function pickDoneTransition(transitions: Transition[]): Transition | null {
  const done = transitions.filter(
    (transition) => transition.id && isDoneTransition(transition),
  );
  if (done.length === 0) return null;
  return (
    done.find((transition) => DONE_NAME.test(transition.name ?? "")) ??
    done.find((transition) => DONE_NAME.test(transition.to?.name ?? "")) ??
    done[0]
  );
}

export async function completeJiraIssue(issueKey: string): Promise<void> {
  try {
    const response = await jiraRequest<TransitionsResponse>(
      `/rest/api/3/issue/${encodeURIComponent(issueKey)}/transitions`,
    );
    const transition = pickDoneTransition(response.transitions ?? []);
    if (!transition?.id) {
      throw new JiraApiError(
        "Jira no tiene una transición disponible hacia un estado completado.",
        400,
      );
    }

    await jiraRequest(
      `/rest/api/3/issue/${encodeURIComponent(issueKey)}/transitions`,
      {
        method: "POST",
        body: JSON.stringify({
          transition: { id: transition.id },
        }),
      },
    );
  } catch (error) {
    if (error instanceof JiraApiError && error.status === 403) {
      throw new JiraApiError(
        "Jira no tiene permiso de escritura. Si usas OAuth, añade write:jira-work y vuelve a vincular la cuenta.",
        403,
      );
    }
    throw error;
  }
}
