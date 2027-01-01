import { NextResponse } from "next/server";
import {
  getGoogleAppCredentials,
  GOOGLE_OAUTH_STATE_COOKIE,
} from "@/lib/google/config";
import { buildGoogleAuthorizeUrl, createOauthState } from "@/lib/google/oauth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const credentials = await getGoogleAppCredentials();

  if (!credentials) {
    return NextResponse.redirect(
      new URL("/cuentas?google=falta-configuracion", origin),
    );
  }

  const state = createOauthState();
  const authorizeUrl = await buildGoogleAuthorizeUrl(origin, state);
  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set({
    name: GOOGLE_OAUTH_STATE_COOKIE,
    value: state,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
    secure: origin.startsWith("https://"),
  });
  return response;
}
