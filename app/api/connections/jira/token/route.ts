import { NextResponse } from "next/server";
import { readConnections } from "@/lib/connections/store";
import { getPublicConnectionsStatus } from "@/lib/connections/status";
import { connectJiraWithToken } from "@/lib/jira/token";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    siteUrl?: unknown;
    email?: unknown;
    apiToken?: unknown;
  };

  const store = await readConnections();
  const siteUrl =
    typeof body.siteUrl === "string" && body.siteUrl.trim()
      ? body.siteUrl.trim()
      : store.jiraToken?.siteUrl ?? "";
  const email =
    typeof body.email === "string" && body.email.trim()
      ? body.email.trim()
      : store.jiraToken?.email ?? "";
  const apiToken =
    typeof body.apiToken === "string" && body.apiToken.trim()
      ? body.apiToken.trim()
      : store.jiraToken?.apiToken ?? "";

  try {
    await connectJiraWithToken({ siteUrl, email, apiToken });
    const origin = new URL(request.url).origin;
    return NextResponse.json(await getPublicConnectionsStatus(origin));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No se pudo vincular Jira con ese token.",
      },
      { status: 401 },
    );
  }
}
