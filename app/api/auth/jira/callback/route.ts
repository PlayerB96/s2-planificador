import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { saveJiraConnection } from "@/lib/connections/store";
import { JIRA_OAUTH_STATE_COOKIE } from "@/lib/jira/config";
import { exchangeJiraCode } from "@/lib/jira/oauth";

export const dynamic = "force-dynamic";

function redirectToAccounts(origin: string, jira: string) {
  const response = NextResponse.redirect(new URL(`/cuentas?jira=${jira}`, origin));
  response.cookies.set({
    name: JIRA_OAUTH_STATE_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const error = url.searchParams.get("error");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const expectedState = cookieStore.get(JIRA_OAUTH_STATE_COOKIE)?.value;

  if (error) {
    return redirectToAccounts(origin, "cancelado");
  }

  if (!code || !state || !expectedState || state !== expectedState) {
    return redirectToAccounts(origin, "error");
  }

  try {
    const connection = await exchangeJiraCode(code, origin);
    await saveJiraConnection(connection);
    return redirectToAccounts(origin, "conectado");
  } catch {
    return redirectToAccounts(origin, "error");
  }
}
