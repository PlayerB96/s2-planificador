import { NextResponse } from "next/server";
import { saveNotionAppCredentials } from "@/lib/connections/store";
import { getPublicConnectionsStatus } from "@/lib/connections/status";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    clientId?: unknown;
    clientSecret?: unknown;
  };

  const clientId = typeof body.clientId === "string" ? body.clientId.trim() : "";
  const clientSecret =
    typeof body.clientSecret === "string" ? body.clientSecret.trim() : "";

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: "Indica el Client ID y el Client Secret de Notion." },
      { status: 400 },
    );
  }

  await saveNotionAppCredentials({ clientId, clientSecret });
  const origin = new URL(request.url).origin;
  return NextResponse.json(await getPublicConnectionsStatus(origin));
}
