import { readConnections } from "@/lib/connections/store";
import {
  getNotionAppCredentials,
  getNotionRedirectUri,
} from "@/lib/notion/config";
import type { PublicConnectionsStatus } from "@/types/connections";

export async function getPublicConnectionsStatus(
  origin?: string,
): Promise<PublicConnectionsStatus> {
  const [store, credentials] = await Promise.all([
    readConnections(),
    getNotionAppCredentials(),
  ]);

  return {
    notion: {
      configured: Boolean(credentials),
      connected: Boolean(store.notion?.accessToken),
      workspaceName: store.notion?.workspaceName ?? null,
      workspaceIcon: store.notion?.workspaceIcon ?? null,
      selectedSource: store.notion?.selectedSource ?? null,
      redirectUri: getNotionRedirectUri(origin),
    },
  };
}
