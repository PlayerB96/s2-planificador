import {
  readConnections,
  saveNotionConnection,
} from "@/lib/connections/store";
import { NOTION_VERSION } from "@/lib/notion/config";
import { refreshNotionConnection } from "@/lib/notion/oauth";
import type { NotionConnection } from "@/types/connections";

type NotionErrorBody = {
  message?: string;
  code?: string;
};

export class NotionApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "NotionApiError";
    this.status = status;
  }
}

function shouldRefresh(connection: NotionConnection): boolean {
  if (!connection.expiresAt) return false;
  return connection.expiresAt - Date.now() < 60_000;
}

async function getActiveConnection(): Promise<NotionConnection> {
  const store = await readConnections();
  if (!store.notion) {
    throw new NotionApiError("Notion no está vinculado.", 401);
  }

  if (shouldRefresh(store.notion) && store.notion.refreshToken) {
    const refreshed = await refreshNotionConnection(store.notion);
    await saveNotionConnection(refreshed);
    return refreshed;
  }

  return store.notion;
}

async function parseError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as NotionErrorBody;
    return body.message ?? `Notion respondió con estado ${response.status}.`;
  } catch {
    return `Notion respondió con estado ${response.status}.`;
  }
}

export async function notionRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  let connection = await getActiveConnection();

  const send = (token: string) =>
    fetch(`https://api.notion.com/v1${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
        ...init.headers,
      },
      signal: AbortSignal.timeout(15_000),
    });

  let response = await send(connection.accessToken);

  if (response.status === 401 && connection.refreshToken) {
    connection = await refreshNotionConnection(connection);
    await saveNotionConnection(connection);
    response = await send(connection.accessToken);
  }

  if (!response.ok) {
    throw new NotionApiError(await parseError(response), response.status);
  }

  return (await response.json()) as T;
}
