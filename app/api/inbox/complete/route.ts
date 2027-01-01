import { NextResponse } from "next/server";
import { GoogleApiError } from "@/lib/google/client";
import {
  completeInboxItem,
  isPendingSource,
  isSafeItemId,
} from "@/lib/inbox/complete";
import { getInboxItems } from "@/lib/sources";
import { JiraApiError } from "@/lib/jira/client";
import { NotionApiError } from "@/lib/notion/client";

export const dynamic = "force-dynamic";

function errorStatus(error: unknown): number {
  if (
    error instanceof GoogleApiError ||
    error instanceof JiraApiError ||
    error instanceof NotionApiError
  ) {
    return error.status;
  }
  return 500;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "No se pudo marcar la actividad como completada.";
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    id?: unknown;
    source?: unknown;
    originalId?: unknown;
  };

  const id = typeof body.id === "string" ? body.id.trim() : "";
  const originalId =
    typeof body.originalId === "string" ? body.originalId.trim() : "";

  if (!isSafeItemId(id) || !isSafeItemId(originalId) || !isPendingSource(body.source)) {
    return NextResponse.json(
      { error: "Indica una actividad válida para completarla." },
      { status: 400 },
    );
  }

  try {
    await completeInboxItem({
      id,
      source: body.source,
      originalId,
    });
    return NextResponse.json({ items: await getInboxItems() });
  } catch (error) {
    return NextResponse.json(
      { error: errorMessage(error) },
      { status: errorStatus(error) },
    );
  }
}
