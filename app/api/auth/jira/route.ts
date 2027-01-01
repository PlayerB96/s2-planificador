import { NextResponse } from "next/server";
import { getJiraAppCredentials, JIRA_OAUTH_STATE_COOKIE } from "@/lib/jira/config";
import { buildJiraAuthorizeUrl, createOauthState } from "@/lib/jira/oauth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const credentials = await getJiraAppCredentials();

  if (!credentials) {
    return NextResponse.redirect(
      new URL("/cuentas?jira=falta-configuracion", origin),
    );
  }

  const state = createOauthState();
  const authorizeUrl = await buildJiraAuthorizeUrl(origin, state);
  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set({
    name: JIRA_OAUTH_STATE_COOKIE,
    value: state,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
    secure: origin.startsWith("https://"),
  });
  return response;
}
