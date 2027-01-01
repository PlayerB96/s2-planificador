import { NextResponse } from "next/server";
import { clearJiraSetup } from "@/lib/connections/store";
import { getPublicConnectionsStatus } from "@/lib/connections/status";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  await clearJiraSetup();
  const origin = new URL(request.url).origin;
  return NextResponse.json(await getPublicConnectionsStatus(origin));
}
