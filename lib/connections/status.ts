import { readConnections } from "@/lib/connections/store";
import {
  getGoogleAppCredentials,
  getGoogleRedirectUri,
} from "@/lib/google/config";
import {
  getJiraAppCredentials,
  getJiraRedirectUri,
} from "@/lib/jira/config";
import {
  getNotionAppCredentials,
  getNotionRedirectUri,
} from "@/lib/notion/config";
import type { PublicConnectionsStatus } from "@/types/connections";

export async function getPublicConnectionsStatus(
  origin?: string,
): Promise<PublicConnectionsStatus> {
  const [store, notionCredentials, jiraCredentials, googleCredentials] =
    await Promise.all([
      readConnections(),
      getNotionAppCredentials(),
      getJiraAppCredentials(),
      getGoogleAppCredentials(),
    ]);

  return {
    notion: {
      configured: Boolean(notionCredentials) || Boolean(store.notionToken),
      connected: Boolean(store.notion?.accessToken),
      authType: store.notion?.authType ?? null,
      hasInternalToken: Boolean(store.notionToken),
      workspaceName: store.notion?.workspaceName ?? null,
      workspaceIcon: store.notion?.workspaceIcon ?? null,
      selectedSource: store.notion?.selectedSource ?? null,
      redirectUri: getNotionRedirectUri(origin),
    },
    jira: {
      configured: Boolean(jiraCredentials) || Boolean(store.jiraToken),
      connected: Boolean(store.jira?.accessToken),
      authType: store.jira?.authType ?? null,
      hasApiToken: Boolean(store.jiraToken),
      displayName: store.jira?.displayName ?? null,
      siteName: store.jira?.siteName ?? null,
      siteUrl: store.jira?.siteUrl ?? null,
      sites: store.jira?.sites ?? [],
      selectedSource: store.jira?.selectedSource ?? null,
      redirectUri: getJiraRedirectUri(origin),
    },
    google: {
      configured: Boolean(googleCredentials),
      connected: Boolean(store.google?.accessToken),
      authType: store.google?.authType ?? null,
      email: store.google?.email ?? null,
      displayName: store.google?.displayName ?? null,
      selectedSource: store.google?.selectedSource ?? null,
      redirectUri: getGoogleRedirectUri(origin),
    },
  };
}
