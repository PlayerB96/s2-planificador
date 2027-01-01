import { randomBytes } from "node:crypto";
import {
  getGoogleAppCredentials,
  getGoogleRedirectUri,
  GOOGLE_OAUTH_SCOPES,
} from "@/lib/google/config";
import type { GoogleConnection } from "@/types/connections";

type GoogleTokenResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
};

type GoogleUserInfo = {
  email?: string;
  name?: string;
};

function toConnection(
  payload: GoogleTokenResponse,
  previous?: GoogleConnection | null,
): Pick<
  GoogleConnection,
  "accessToken" | "refreshToken" | "expiresAt" | "authType"
> {
  if (!payload.access_token) {
    throw new Error("Google no devolvió un token de acceso.");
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
): Promise<GoogleTokenResponse> {
  const credentials = await getGoogleAppCredentials();
  if (!credentials) {
    throw new Error(
      "Falta configurar el Client ID y el Client Secret de Google.",
    );
  }

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      ...body,
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  const payload = (await response.json()) as GoogleTokenResponse;
  if (!response.ok) {
    throw new Error(
      payload.error_description ??
        payload.error ??
        "No se pudo completar la autorización de Google.",
    );
  }
  return payload;
}

async function fetchUserInfo(accessToken: string): Promise<GoogleUserInfo> {
  const response = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    throw new Error("No se pudo leer el perfil de Google.");
  }

  return (await response.json()) as GoogleUserInfo;
}

export function createOauthState(): string {
  return randomBytes(24).toString("hex");
}

export async function buildGoogleAuthorizeUrl(
  origin: string,
  state: string,
): Promise<string> {
  const credentials = await getGoogleAppCredentials();
  if (!credentials) {
    throw new Error(
      "Falta configurar el Client ID y el Client Secret de Google.",
    );
  }

  const params = new URLSearchParams({
    client_id: credentials.clientId,
    redirect_uri: getGoogleRedirectUri(origin),
    response_type: "code",
    scope: GOOGLE_OAUTH_SCOPES,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCode(
  code: string,
  origin: string,
): Promise<GoogleConnection> {
  const payload = await requestToken({
    grant_type: "authorization_code",
    code,
    redirect_uri: getGoogleRedirectUri(origin),
  });
  const tokens = toConnection(payload);
  const profile = await fetchUserInfo(tokens.accessToken);

  return {
    ...tokens,
    email: profile.email ?? null,
    displayName: profile.name ?? profile.email ?? null,
    selectedSource: null,
  };
}

export async function refreshGoogleConnection(
  connection: GoogleConnection,
): Promise<GoogleConnection> {
  if (!connection.refreshToken) {
    throw new Error("La sesión de Google expiró. Vuelve a vincular la cuenta.");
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
