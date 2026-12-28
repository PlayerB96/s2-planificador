import { NextResponse } from "next/server";
import { getNotionAppCredentials, NOTION_OAUTH_STATE_COOKIE } from "@/lib/notion/config";
import { buildNotionAuthorizeUrl, createOauthState } from "@/lib/notion/oauth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const credentials = await getNotionAppCredentials();

  if (!credentials) {
    return NextResponse.redirect(
      new URL("/cuentas?notion=falta-configuracion", origin),
    );
  }

  const state = createOauthState();
  const authorizeUrl = await buildNotionAuthorizeUrl(origin, state);
  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set({
    name: NOTION_OAUTH_STATE_COOKIE,
    value: state,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
    secure: origin.startsWith("https://"),
  });
  return response;
}
