import { readConnections } from "@/lib/connections/store";
import type { NotionAppCredentials } from "@/types/connections";

export const NOTION_VERSION = "2026-12-01";
export const NOTION_OAUTH_STATE_COOKIE = "notion_oauth_state";
export const DEFAULT_NOTION_REDIRECT_URI =
  "http://localhost:3000/api/auth/notion/callback";

function readEnv(name: string): string | null {
  const value = process.env[name];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function getNotionRedirectUri(origin?: string): string {
  const fromEnv = readEnv("NOTION_REDIRECT_URI");
  if (fromEnv) return fromEnv;
  if (origin) return `${origin}/api/auth/notion/callback`;
  return DEFAULT_NOTION_REDIRECT_URI;
}

export async function getNotionAppCredentials(): Promise<NotionAppCredentials | null> {
  const clientId = readEnv("NOTION_CLIENT_ID");
  const clientSecret = readEnv("NOTION_CLIENT_SECRET");
  if (clientId && clientSecret) {
    return { clientId, clientSecret };
  }

  const store = await readConnections();
  if (!store.notionApp) return null;
  if (
    store.notionApp.clientSecret.startsWith("ntn_") ||
    store.notionApp.clientSecret.startsWith("secret_")
  ) {
    return null;
  }
  return store.notionApp;
}

export function isNotionId(value: string): boolean {
  return /^[0-9a-f]{32}$/i.test(value.replaceAll("-", ""));
}
