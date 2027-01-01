import { NextResponse } from "next/server";
import { readConnections, saveJiraConnection } from "@/lib/connections/store";
import { getPublicConnectionsStatus } from "@/lib/connections/status";
import { isJiraCloudId } from "@/lib/jira/config";
import { loadJiraProfileForSite } from "@/lib/jira/oauth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { id?: unknown };
  const id = typeof body.id === "string" ? body.id.trim() : "";

  if (!isJiraCloudId(id)) {
    return NextResponse.json(
      { error: "Selecciona un sitio válido de Jira." },
      { status: 400 },
    );
  }

  const store = await readConnections();
  if (!store.jira) {
    return NextResponse.json(
      { error: "Vincula tu cuenta de Jira para elegir el sitio." },
      { status: 401 },
    );
  }

  const site = store.jira.sites.find((item) => item.id === id);
  if (!site) {
    return NextResponse.json(
      { error: "Ese sitio no está autorizado en la cuenta vinculada." },
      { status: 404 },
    );
  }

  try {
    const connection = await loadJiraProfileForSite(store.jira, site);
    await saveJiraConnection(connection);
    const origin = new URL(request.url).origin;
    return NextResponse.json(await getPublicConnectionsStatus(origin));
  } catch {
    return NextResponse.json(
      { error: "No se pudo guardar el sitio seleccionado." },
      { status: 500 },
    );
  }
}
