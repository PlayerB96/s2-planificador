import { NextResponse } from "next/server";
import { clearGoogleConnection } from "@/lib/connections/store";
import { getPublicConnectionsStatus } from "@/lib/connections/status";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  await clearGoogleConnection();
  const origin = new URL(request.url).origin;
  return NextResponse.json(await getPublicConnectionsStatus(origin));
}
