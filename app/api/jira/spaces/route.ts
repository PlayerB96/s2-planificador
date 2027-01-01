import { NextResponse } from "next/server";
import { readConnections } from "@/lib/connections/store";
import { JiraApiError } from "@/lib/jira/client";
import { listJiraSpaces } from "@/lib/jira/spaces";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = await readConnections();
  if (!store.jira) {
    return NextResponse.json(
      { error: "Vincula tu cuenta de Jira para ver los espacios." },
      { status: 401 },
    );
  }

  if (store.jira.authType === "oauth" && !store.jira.cloudId) {
    return NextResponse.json(
      { error: "Elige el sitio de Jira para ver los espacios." },
      { status: 400 },
    );
  }

  try {
    const spaces = await listJiraSpaces();
    return NextResponse.json({ spaces });
  } catch (error) {
    const message =
      error instanceof JiraApiError
        ? error.message
        : "No se pudieron cargar los espacios de Jira.";
    const status = error instanceof JiraApiError ? error.status : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
