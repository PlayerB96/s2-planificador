import { NextResponse } from "next/server";
import {
  isInternalNotionToken,
  saveNotionAppCredentials,
} from "@/lib/connections/store";
import { getPublicConnectionsStatus } from "@/lib/connections/status";
import { connectNotionWithToken } from "@/lib/notion/internal";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    clientId?: unknown;
    clientSecret?: unknown;
    token?: unknown;
  };

  const token = typeof body.token === "string" ? body.token.trim() : "";
  const clientId = typeof body.clientId === "string" ? body.clientId.trim() : "";
  const clientSecret =
    typeof body.clientSecret === "string" ? body.clientSecret.trim() : "";
  const origin = new URL(request.url).origin;

  if (token || isInternalNotionToken(clientSecret)) {
    try {
      await connectNotionWithToken(token || clientSecret);
      return NextResponse.json(await getPublicConnectionsStatus(origin));
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "No se pudo vincular Notion con ese token.",
        },
        { status: 401 },
      );
    }
  }

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      {
        error:
          "Pega el token de la API, o el OAuth Client ID y el OAuth Client Secret.",
      },
      { status: 400 },
    );
  }

  await saveNotionAppCredentials({ clientId, clientSecret });
  return NextResponse.json(await getPublicConnectionsStatus(origin));
}
