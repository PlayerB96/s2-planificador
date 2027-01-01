import { randomBytes } from "node:crypto";
import {
  getNotionAppCredentials,
  getNotionRedirectUri,
} from "@/lib/notion/config";
import type { NotionConnection } from "@/types/connections";

type NotionTokenResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  bot_id?: string;
  workspace_id?: string;
  workspace_name?: string | null;
  workspace_icon?: string | null;
  error?: string;
};

function basicAuthHeader(clientId: string, clientSecret: string): string {
  return `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`;
}

function toConnection(
  payload: NotionTokenResponse,
  previous?: NotionConnection | null,
): NotionConnection {
  if (!payload.access_token) {
    throw new Error("Notion no devolvió un token de acceso.");
  }

  const expiresAt =
    typeof payload.expires_in === "number"
      ? Date.now() + payload.expires_in * 1000
      : previous?.expiresAt ?? null;

  return {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token ?? previous?.refreshToken ?? null,
    expiresAt,
    botId: payload.bot_id ?? previous?.botId ?? null,
    workspaceId: payload.workspace_id ?? previous?.workspaceId ?? null,
    workspaceName: payload.workspace_name ?? previous?.workspaceName ?? null,
    workspaceIcon: payload.workspace_icon ?? previous?.workspaceIcon ?? null,
    selectedSource: previous?.selectedSource ?? null,
    authType: "oauth",
  };
}

async function requestToken(
  body: Record<string, string>,
): Promise<NotionTokenResponse> {
  const credentials = await getNotionAppCredentials();
  if (!credentials) {
    throw new Error("Falta configurar el Client ID y el Client Secret de Notion.");
  }

  const response = await fetch("https://api.notion.com/v1/oauth/token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: basicAuthHeader(
        credentials.clientId,
        credentials.clientSecret,
      ),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });

  const payload = (await response.json()) as NotionTokenResponse;
  if (!response.ok) {
    throw new Error(payload.error ?? "No se pudo completar la autorización de Notion.");
  }
  return payload;
}

export function createOauthState(): string {
  return randomBytes(24).toString("hex");
}

export async function buildNotionAuthorizeUrl(
  origin: string,
  state: string,
): Promise<string> {
  const credentials = await getNotionAppCredentials();
  if (!credentials) {
    throw new Error("Falta configurar el Client ID y el Client Secret de Notion.");
  }

  const params = new URLSearchParams({
    client_id: credentials.clientId,
    response_type: "code",
    owner: "user",
    redirect_uri: getNotionRedirectUri(origin),
    state,
  });

  return `https://api.notion.com/v1/oauth/authorize?${params.toString()}`;
}

export async function exchangeNotionCode(
  code: string,
  origin: string,
): Promise<NotionConnection> {
  const payload = await requestToken({
    grant_type: "authorization_code",
    code,
    redirect_uri: getNotionRedirectUri(origin),
  });
  return toConnection(payload);
}

export async function refreshNotionConnection(
  connection: NotionConnection,
): Promise<NotionConnection> {
  if (!connection.refreshToken) {
    throw new Error("La sesión de Notion expiró. Vuelve a vincular la cuenta.");
  }

  const payload = await requestToken({
    grant_type: "refresh_token",
    refresh_token: connection.refreshToken,
  });
  return toConnection(payload, connection);
}
