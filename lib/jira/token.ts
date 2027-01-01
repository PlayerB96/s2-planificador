import {
  saveJiraConnection,
  saveJiraTokenCredentials,
} from "@/lib/connections/store";
import { normalizeJiraSiteUrl } from "@/lib/jira/config";
import type { JiraConnection } from "@/types/connections";

type JiraMyself = {
  accountId?: string;
  displayName?: string;
  emailAddress?: string;
  message?: string;
  errorMessages?: string[];
};

function basicAuthHeader(email: string, apiToken: string): string {
  return `Basic ${Buffer.from(`${email}:${apiToken}`).toString("base64")}`;
}

export async function connectJiraWithToken(input: {
  siteUrl: string;
  email: string;
  apiToken: string;
}): Promise<JiraConnection> {
  const siteUrl = normalizeJiraSiteUrl(input.siteUrl);
  const email = input.email.trim();
  const apiToken = input.apiToken.trim();

  if (!siteUrl) {
    throw new Error(
      "Usa la URL de tu sitio de Jira, por ejemplo https://tu-sitio.atlassian.net.",
    );
  }
  if (!email || !apiToken) {
    throw new Error("Pega el correo de Atlassian y el token de la API.");
  }

  const response = await fetch(`${siteUrl}/rest/api/3/myself`, {
    headers: {
      Authorization: basicAuthHeader(email, apiToken),
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(15_000),
  });

  const payload = (await response.json().catch(() => ({}))) as JiraMyself;
  if (!response.ok) {
    throw new Error(
      payload.errorMessages?.[0] ??
        payload.message ??
        "Jira rechazó el correo o el token. Revisa los datos e inténtalo de nuevo.",
    );
  }

  const connection: JiraConnection = {
    accessToken: apiToken,
    refreshToken: null,
    expiresAt: null,
    email,
    accountId: payload.accountId ?? null,
    displayName: payload.displayName ?? email,
    cloudId: null,
    siteUrl,
    siteName: siteUrl.replace("https://", ""),
    sites: [
      {
        id: siteUrl,
        name: siteUrl.replace("https://", ""),
        url: siteUrl,
      },
    ],
    selectedSource: null,
    authType: "token",
  };

  await saveJiraTokenCredentials({ siteUrl, email, apiToken });
  await saveJiraConnection(connection);
  return connection;
}
