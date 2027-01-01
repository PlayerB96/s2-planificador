import { readConnections } from "@/lib/connections/store";
import type { JiraAppCredentials } from "@/types/connections";

export const JIRA_OAUTH_STATE_COOKIE = "jira_oauth_state";
export const DEFAULT_JIRA_REDIRECT_URI =
  "http://localhost:3000/api/auth/jira/callback";
export const JIRA_OAUTH_SCOPES =
  "read:jira-work write:jira-work read:jira-user offline_access";

function readEnv(name: string): string | null {
  const value = process.env[name];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function getJiraRedirectUri(origin?: string): string {
  const fromEnv = readEnv("JIRA_REDIRECT_URI");
  if (fromEnv) return fromEnv;
  if (origin) return `${origin}/api/auth/jira/callback`;
  return DEFAULT_JIRA_REDIRECT_URI;
}

export async function getJiraAppCredentials(): Promise<JiraAppCredentials | null> {
  const clientId = readEnv("JIRA_CLIENT_ID");
  const clientSecret = readEnv("JIRA_CLIENT_SECRET");
  if (clientId && clientSecret) {
    return { clientId, clientSecret };
  }

  const store = await readConnections();
  return store.jiraApp;
}

export function normalizeJiraSiteUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const url = new URL(withProtocol);
    const hostname = url.hostname.toLowerCase();
    if (url.protocol !== "https:") return null;
    if (!hostname.endsWith(".atlassian.net")) return null;
    if (hostname === "atlassian.net") return null;
    return `https://${hostname}`;
  } catch {
    return null;
  }
}

export function isJiraProjectId(value: string): boolean {
  return /^\d+$/.test(value);
}

export function isJiraCloudId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}
