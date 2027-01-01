import { NextResponse } from "next/server";
import { saveJiraSelectedSource } from "@/lib/connections/store";
import { getPublicConnectionsStatus } from "@/lib/connections/status";
import { isJiraProjectId } from "@/lib/jira/config";
import { listJiraSpaces } from "@/lib/jira/spaces";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { id?: unknown };
  const id = typeof body.id === "string" ? body.id.trim() : "";

  if (!isJiraProjectId(id)) {
    return NextResponse.json(
      { error: "Selecciona un espacio válido de Jira." },
      { status: 400 },
    );
  }

  try {
    const spaces = await listJiraSpaces();
    const selected = spaces.find((space) => space.id === id);

    if (!selected) {
      return NextResponse.json(
        {
          error:
            "Ese espacio no está disponible. Revisa los permisos y vuelve a intentarlo.",
        },
        { status: 404 },
      );
    }

    await saveJiraSelectedSource(selected);
    const origin = new URL(request.url).origin;
    return NextResponse.json(await getPublicConnectionsStatus(origin));
  } catch {
    return NextResponse.json(
      { error: "No se pudo guardar el espacio seleccionado." },
      { status: 500 },
    );
  }
}
