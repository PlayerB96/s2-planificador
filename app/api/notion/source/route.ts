import { NextResponse } from "next/server";
import { saveNotionSelectedSource } from "@/lib/connections/store";
import { getPublicConnectionsStatus } from "@/lib/connections/status";
import { isNotionId } from "@/lib/notion/config";
import { listNotionProjects } from "@/lib/notion/projects";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { id?: unknown };
  const id = typeof body.id === "string" ? body.id.trim() : "";

  if (!isNotionId(id)) {
    return NextResponse.json(
      { error: "Selecciona un proyecto válido de Notion." },
      { status: 400 },
    );
  }

  try {
    const projects = await listNotionProjects();
    const selected = projects.find(
      (project) => project.id.replaceAll("-", "") === id.replaceAll("-", ""),
    );

    if (!selected) {
      return NextResponse.json(
        {
          error:
            "Ese proyecto no está disponible. Compártelo con la conexión y vuelve a intentarlo.",
        },
        { status: 404 },
      );
    }

    await saveNotionSelectedSource(selected);
    const origin = new URL(request.url).origin;
    return NextResponse.json(await getPublicConnectionsStatus(origin));
  } catch {
    return NextResponse.json(
      { error: "No se pudo guardar el proyecto seleccionado." },
      { status: 500 },
    );
  }
}
