import { NextResponse } from "next/server";
import { getPublicConnectionsStatus } from "@/lib/connections/status";
import { getInboxItems } from "@/lib/sources";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const origin = new URL(request.url).origin;
    const [items, connections] = await Promise.all([
      getInboxItems(),
      getPublicConnectionsStatus(origin),
    ]);
    return NextResponse.json({ items, connections });
  } catch {
    return NextResponse.json(
      { error: "No se pudieron cargar los pendientes." },
      { status: 500 },
    );
  }
}
