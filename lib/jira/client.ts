import {
  readConnections,
  saveJiraConnection,
} from "@/lib/connections/store";
import { refreshJiraConnection } from "@/lib/jira/oauth";
import type { JiraConnection } from "@/types/connections";

type JiraErrorBody = {
  errorMessages?: string[];
  message?: string;
  error?: string;
};

export class JiraApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "JiraApiError";
    this.status = status;
  }
}

function shouldRefresh(connection: JiraConnection): boolean {
  if (!connection.expiresAt) return false;
  return connection.expiresAt - Date.now() < 60_000;
}

function basicAuthHeader(email: string, apiToken: string): string {
  return `Basic ${Buffer.from(`${email}:${apiToken}`).toString("base64")}`;
}

export function getJiraApiBase(connection: JiraConnection): string {
  if (connection.authType === "oauth") {
    if (!connection.cloudId) {
      throw new JiraApiError("Elige el sitio de Jira para continuar.", 400);
    }
    return `https://api.atlassian.com/ex/jira/${connection.cloudId}`;
  }

  if (!connection.siteUrl) {
    throw new JiraApiError("Falta la URL del sitio de Jira.", 400);
  }
  return connection.siteUrl;
}

function authorizationHeader(connection: JiraConnection): string {
  if (connection.authType === "token") {
    if (!connection.email) {
      throw new JiraApiError("Falta el correo de la cuenta de Jira.", 401);
    }
    return basicAuthHeader(connection.email, connection.accessToken);
  }
  return `Bearer ${connection.accessToken}`;
}

async function getActiveConnection(): Promise<JiraConnection> {
  const store = await readConnections();
  if (!store.jira) {
    throw new JiraApiError("Jira no está vinculado.", 401);
  }

  if (shouldRefresh(store.jira) && store.jira.refreshToken) {
    const refreshed = await refreshJiraConnection(store.jira);
    await saveJiraConnection(refreshed);
    return refreshed;
  }

  return store.jira;
}

async function parseError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as JiraErrorBody;
    return (
      body.errorMessages?.[0] ??
      body.message ??
      body.error ??
      `Jira respondió con estado ${response.status}.`
    );
  } catch {
    return `Jira respondió con estado ${response.status}.`;
  }
}

export async function jiraRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  let connection = await getActiveConnection();

  const send = (current: JiraConnection) =>
    fetch(`${getJiraApiBase(current)}${path}`, {
      ...init,
      headers: {
        Authorization: authorizationHeader(current),
        Accept: "application/json",
        "Content-Type": "application/json",
        ...init.headers,
      },
      signal: AbortSignal.timeout(15_000),
    });

  let response = await send(connection);

  if (response.status === 401 && connection.refreshToken) {
    connection = await refreshJiraConnection(connection);
    await saveJiraConnection(connection);
    response = await send(connection);
  }

  if (!response.ok) {
    throw new JiraApiError(await parseError(response), response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
