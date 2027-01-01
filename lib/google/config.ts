import { readConnections } from "@/lib/connections/store";
import type { GoogleAppCredentials } from "@/types/connections";

export const GOOGLE_OAUTH_STATE_COOKIE = "google_oauth_state";
export const DEFAULT_GOOGLE_REDIRECT_URI =
  "http://localhost:3000/api/auth/google/callback";
export const GOOGLE_OAUTH_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/calendar.readonly",
].join(" ");

function readEnv(name: string): string | null {
  const value = process.env[name];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function getGoogleRedirectUri(origin?: string): string {
  const fromEnv = readEnv("GOOGLE_REDIRECT_URI");
  if (fromEnv) return fromEnv;
  if (origin) {
    try {
      const url = new URL(origin);
      if (url.hostname === "127.0.0.1") {
        url.hostname = "localhost";
      }
      return `${url.origin}/api/auth/google/callback`;
    } catch {
      return DEFAULT_GOOGLE_REDIRECT_URI;
    }
  }
  return DEFAULT_GOOGLE_REDIRECT_URI;
}

export async function getGoogleAppCredentials(): Promise<GoogleAppCredentials | null> {
  const clientId = readEnv("GOOGLE_CLIENT_ID");
  const clientSecret = readEnv("GOOGLE_CLIENT_SECRET");
  if (clientId && clientSecret) {
    return { clientId, clientSecret };
  }

  const store = await readConnections();
  return store.googleApp;
}

export function isGoogleCalendarId(value: string): boolean {
  return (
    value.length > 0 &&
    value.length <= 256 &&
    !/[\s<>"]/.test(value)
  );
}
