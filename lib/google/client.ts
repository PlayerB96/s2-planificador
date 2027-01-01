import {
  readConnections,
  saveGoogleConnection,
} from "@/lib/connections/store";
import { refreshGoogleConnection } from "@/lib/google/oauth";
import type { GoogleConnection } from "@/types/connections";

type GoogleErrorBody = {
  error?: {
    message?: string;
    status?: string;
  };
};

export class GoogleApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "GoogleApiError";
    this.status = status;
  }
}

function shouldRefresh(connection: GoogleConnection): boolean {
  if (!connection.expiresAt) return false;
  return connection.expiresAt - Date.now() < 60_000;
}

async function getActiveConnection(): Promise<GoogleConnection> {
  const store = await readConnections();
  if (!store.google) {
    throw new GoogleApiError("Google Calendar no está vinculado.", 401);
  }

  if (shouldRefresh(store.google) && store.google.refreshToken) {
    const refreshed = await refreshGoogleConnection(store.google);
    await saveGoogleConnection(refreshed);
    return refreshed;
  }

  return store.google;
}

async function parseError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as GoogleErrorBody;
    return (
      body.error?.message ??
      `Google Calendar respondió con estado ${response.status}.`
    );
  } catch {
    return `Google Calendar respondió con estado ${response.status}.`;
  }
}

export async function googleRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  let connection = await getActiveConnection();

  const send = (token: string) =>
    fetch(`https://www.googleapis.com${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
      signal: AbortSignal.timeout(15_000),
    });

  let response = await send(connection.accessToken);

  if (response.status === 401 && connection.refreshToken) {
    connection = await refreshGoogleConnection(connection);
    await saveGoogleConnection(connection);
    response = await send(connection.accessToken);
  }

  if (!response.ok) {
    throw new GoogleApiError(await parseError(response), response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
