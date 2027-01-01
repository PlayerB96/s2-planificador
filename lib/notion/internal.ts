import { saveNotionConnection, saveNotionToken } from "@/lib/connections/store";
import { NOTION_VERSION } from "@/lib/notion/config";
import type { NotionConnection } from "@/types/connections";

type NotionMeResponse = {
  id?: string;
  name?: string | null;
  avatar_url?: string | null;
  bot?: {
    workspace_name?: string | null;
    workspace_id?: string | null;
  };
  message?: string;
};

export async function connectNotionWithToken(
  token: string,
): Promise<NotionConnection> {
  const response = await fetch("https://api.notion.com/v1/users/me", {
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": NOTION_VERSION,
    },
    signal: AbortSignal.timeout(15_000),
  });

  const payload = (await response.json()) as NotionMeResponse;
  if (!response.ok) {
    throw new Error(
      payload.message ?? "Notion rechazó el token. Copia de nuevo el token de la API.",
    );
  }

  const connection: NotionConnection = {
    accessToken: token,
    refreshToken: null,
    expiresAt: null,
    botId: payload.id ?? null,
    workspaceId: payload.bot?.workspace_id ?? null,
    workspaceName: payload.bot?.workspace_name ?? payload.name ?? "Notion",
    workspaceIcon: payload.avatar_url ?? null,
    selectedSource: null,
    authType: "token",
  };

  await saveNotionToken(token);
  await saveNotionConnection(connection);
  return connection;
}
