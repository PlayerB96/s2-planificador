import { NextResponse } from "next/server";
import { saveGoogleSelectedSource } from "@/lib/connections/store";
import { getPublicConnectionsStatus } from "@/lib/connections/status";
import { listGoogleCalendars } from "@/lib/google/calendars";
import { isGoogleCalendarId } from "@/lib/google/config";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { id?: unknown };
  const id = typeof body.id === "string" ? body.id.trim() : "";

  if (!isGoogleCalendarId(id)) {
    return NextResponse.json(
      { error: "Selecciona un calendario válido de Google." },
      { status: 400 },
    );
  }

  try {
    const calendars = await listGoogleCalendars();
    const selected = calendars.find((calendar) => calendar.id === id);

    if (!selected) {
      return NextResponse.json(
        {
          error:
            "Ese calendario no está disponible. Revisa los permisos y vuelve a intentarlo.",
        },
        { status: 404 },
      );
    }

    await saveGoogleSelectedSource({
      id: selected.id,
      name: selected.name,
      url: selected.url,
    });
    const origin = new URL(request.url).origin;
    return NextResponse.json(await getPublicConnectionsStatus(origin));
  } catch {
    return NextResponse.json(
      { error: "No se pudo guardar el calendario seleccionado." },
      { status: 500 },
    );
  }
}
