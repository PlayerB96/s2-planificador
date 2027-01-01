import { NextResponse } from "next/server";
import { clearJiraConnection } from "@/lib/connections/store";
import { getPublicConnectionsStatus } from "@/lib/connections/status";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  await clearJiraConnection();
  const origin = new URL(request.url).origin;
  return NextResponse.json(await getPublicConnectionsStatus(origin));
}
