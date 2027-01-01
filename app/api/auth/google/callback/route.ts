import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { saveGoogleConnection } from "@/lib/connections/store";
import { GOOGLE_OAUTH_STATE_COOKIE } from "@/lib/google/config";
import { exchangeGoogleCode } from "@/lib/google/oauth";

export const dynamic = "force-dynamic";

function redirectToAccounts(origin: string, google: string) {
  const response = NextResponse.redirect(
    new URL(`/cuentas?google=${google}`, origin),
  );
  response.cookies.set({
    name: GOOGLE_OAUTH_STATE_COOKIE,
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
  const expectedState = cookieStore.get(GOOGLE_OAUTH_STATE_COOKIE)?.value;

  if (error) {
    return redirectToAccounts(origin, "cancelado");
  }

  if (!code || !state || !expectedState || state !== expectedState) {
    return redirectToAccounts(origin, "error");
  }

  try {
    const connection = await exchangeGoogleCode(code, origin);
    await saveGoogleConnection(connection);
    return redirectToAccounts(origin, "conectado");
  } catch {
    return redirectToAccounts(origin, "error");
  }
}
