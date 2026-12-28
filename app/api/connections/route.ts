import { NextResponse } from "next/server";
import { getPublicConnectionsStatus } from "@/lib/connections/status";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const status = await getPublicConnectionsStatus(origin);
  return NextResponse.json(status);
}
