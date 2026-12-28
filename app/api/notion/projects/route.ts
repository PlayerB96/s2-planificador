import { NextResponse } from "next/server";
import { readConnections } from "@/lib/connections/store";
import { NotionApiError } from "@/lib/notion/client";
import { listNotionProjects } from "@/lib/notion/projects";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = await readConnections();
  if (!store.notion) {
    return NextResponse.json(
      { error: "Vincula tu cuenta de Notion para ver los proyectos." },
      { status: 401 },
    );
  }

  try {
    const projects = await listNotionProjects();
    return NextResponse.json({ projects });
  } catch (error) {
    const message =
      error instanceof NotionApiError
        ? error.message
        : "No se pudieron cargar los proyectos de Notion.";
    const status = error instanceof NotionApiError ? error.status : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
