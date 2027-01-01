import { randomBytes } from "node:crypto";
import {
  getJiraAppCredentials,
  getJiraRedirectUri,
  JIRA_OAUTH_SCOPES,
} from "@/lib/jira/config";
import type { JiraConnection, JiraSite } from "@/types/connections";

type JiraTokenResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
};

type AccessibleResource = {
  id?: string;
  name?: string;
  url?: string;
  scopes?: string[];
};

type JiraMyself = {
  accountId?: string;
  displayName?: string;
  emailAddress?: string;
};

function toConnection(
  payload: JiraTokenResponse,
  previous?: JiraConnection | null,
): Pick<
  JiraConnection,
  "accessToken" | "refreshToken" | "expiresAt" | "authType"
> {
  if (!payload.access_token) {
    throw new Error("Jira no devolvió un token de acceso.");
  }

  const expiresAt =
    typeof payload.expires_in === "number"
      ? Date.now() + payload.expires_in * 1000
      : previous?.expiresAt ?? null;

  return {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token ?? previous?.refreshToken ?? null,
    expiresAt,
    authType: "oauth",
  };
}

async function requestToken(
  body: Record<string, string>,
): Promise<JiraTokenResponse> {
  const credentials = await getJiraAppCredentials();
  if (!credentials) {
    throw new Error("Falta configurar el Client ID y el Client Secret de Jira.");
  }

  const response = await fetch("https://auth.atlassian.com/oauth/token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...body,
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  const payload = (await response.json()) as JiraTokenResponse;
  if (!response.ok) {
    throw new Error(
      payload.error_description ??
        payload.error ??
        "No se pudo completar la autorización de Jira.",
    );
  }
  return payload;
}

export function createOauthState(): string {
  return randomBytes(24).toString("hex");
}

export async function buildJiraAuthorizeUrl(
  origin: string,
  state: string,
): Promise<string> {
  const credentials = await getJiraAppCredentials();
  if (!credentials) {
    throw new Error("Falta configurar el Client ID y el Client Secret de Jira.");
  }

  const params = new URLSearchParams({
    audience: "api.atlassian.com",
    client_id: credentials.clientId,
    scope: JIRA_OAUTH_SCOPES,
    redirect_uri: getJiraRedirectUri(origin),
    state,
    response_type: "code",
    prompt: "consent",
  });

  return `https://auth.atlassian.com/authorize?${params.toString()}`;
}

function isJiraResource(resource: AccessibleResource): boolean {
  const scopes = resource.scopes ?? [];
  return scopes.some((scope) => scope.includes("jira"));
}

export async function listJiraAccessibleSites(
  accessToken: string,
): Promise<JiraSite[]> {
  const response = await fetch(
    "https://api.atlassian.com/oauth/token/accessible-resources",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(15_000),
    },
  );

  if (!response.ok) {
    throw new Error("No se pudieron leer los sitios de Jira autorizados.");
  }

  const payload = (await response.json()) as AccessibleResource[];
  const sites: JiraSite[] = [];

  for (const resource of payload) {
    if (!resource.id || !resource.url || !isJiraResource(resource)) continue;
    sites.push({
      id: resource.id,
      name: resource.name?.trim() || resource.url,
      url: resource.url.replace(/\/$/, ""),
    });
  }

  return sites;
}

async function fetchMyself(
  accessToken: string,
  cloudId: string,
): Promise<JiraMyself> {
  const response = await fetch(
    `https://api.atlassian.com/ex/jira/${cloudId}/rest/api/3/myself`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(15_000),
    },
  );

  if (!response.ok) {
    throw new Error("No se pudo leer el perfil de Jira.");
  }

  return (await response.json()) as JiraMyself;
}

export async function exchangeJiraCode(
  code: string,
  origin: string,
): Promise<JiraConnection> {
  const payload = await requestToken({
    grant_type: "authorization_code",
    code,
    redirect_uri: getJiraRedirectUri(origin),
  });
  const tokens = toConnection(payload);
  const sites = await listJiraAccessibleSites(tokens.accessToken);

  if (sites.length === 0) {
    throw new Error("La cuenta de Jira no autorizó ningún sitio.");
  }

  const selected = sites.length === 1 ? sites[0] : null;
  let profile: JiraMyself = {};
  if (selected) {
    profile = await fetchMyself(tokens.accessToken, selected.id);
  }

  return {
    ...tokens,
    email: profile.emailAddress ?? null,
    accountId: profile.accountId ?? null,
    displayName: profile.displayName ?? null,
    cloudId: selected?.id ?? null,
    siteUrl: selected?.url ?? null,
    siteName: selected?.name ?? null,
    sites,
    selectedSource: null,
  };
}

export async function refreshJiraConnection(
  connection: JiraConnection,
): Promise<JiraConnection> {
  if (!connection.refreshToken) {
    throw new Error("La sesión de Jira expiró. Vuelve a vincular la cuenta.");
  }

  const payload = await requestToken({
    grant_type: "refresh_token",
    refresh_token: connection.refreshToken,
  });
  const tokens = toConnection(payload, connection);

  return {
    ...connection,
    ...tokens,
  };
}

export async function loadJiraProfileForSite(
  connection: JiraConnection,
  site: JiraSite,
): Promise<JiraConnection> {
  const profile = await fetchMyself(connection.accessToken, site.id);
  return {
    ...connection,
    cloudId: site.id,
    siteUrl: site.url,
    siteName: site.name,
    email: profile.emailAddress ?? connection.email,
    accountId: profile.accountId ?? connection.accountId,
    displayName: profile.displayName ?? connection.displayName,
    selectedSource: null,
  };
}
