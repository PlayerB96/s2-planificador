import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { saveNotionConnection } from "@/lib/connections/store";
import { NOTION_OAUTH_STATE_COOKIE } from "@/lib/notion/config";
import { exchangeNotionCode } from "@/lib/notion/oauth";

export const dynamic = "force-dynamic";

function redirectToAccounts(origin: string, notion: string) {
  const response = NextResponse.redirect(new URL(`/cuentas?notion=${notion}`, origin));
  response.cookies.set({
    name: NOTION_OAUTH_STATE_COOKIE,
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
  const expectedState = cookieStore.get(NOTION_OAUTH_STATE_COOKIE)?.value;

  if (error) {
    return redirectToAccounts(origin, "cancelado");
  }

  if (!code || !state || !expectedState || state !== expectedState) {
    return redirectToAccounts(origin, "error");
  }

  try {
    const connection = await exchangeNotionCode(code, origin);
    await saveNotionConnection(connection);
    return redirectToAccounts(origin, "conectado");
  } catch {
    return redirectToAccounts(origin, "error");
  }
}
