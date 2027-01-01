import { NextResponse } from "next/server";
import { isInternalNotionToken, readConnections } from "@/lib/connections/store";
import { getPublicConnectionsStatus } from "@/lib/connections/status";
import { connectNotionWithToken } from "@/lib/notion/internal";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { token?: unknown };
  const submitted = typeof body.token === "string" ? body.token.trim() : "";
  const store = await readConnections();
  const token = submitted || store.notionToken || "";

  if (!token || !isInternalNotionToken(token)) {
    return NextResponse.json(
      {
        error:
          "Pega el token de la API de tu conexión interna. Suele empezar por ntn_.",
      },
      { status: 400 },
    );
  }

  try {
    await connectNotionWithToken(token);
    const origin = new URL(request.url).origin;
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
