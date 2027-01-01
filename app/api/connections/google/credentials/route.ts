import { NextResponse } from "next/server";
import { saveGoogleAppCredentials } from "@/lib/connections/store";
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
  const origin = new URL(request.url).origin;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      {
        error: "Pega el OAuth Client ID y el OAuth Client Secret de Google.",
      },
      { status: 400 },
    );
  }

  await saveGoogleAppCredentials({ clientId, clientSecret });
  return NextResponse.json(await getPublicConnectionsStatus(origin));
}
