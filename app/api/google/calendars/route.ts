import { NextResponse } from "next/server";
import { readConnections } from "@/lib/connections/store";
import { listGoogleCalendars } from "@/lib/google/calendars";
import { GoogleApiError } from "@/lib/google/client";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = await readConnections();
  if (!store.google) {
    return NextResponse.json(
      { error: "Vincula tu cuenta de Google Calendar para ver los calendarios." },
      { status: 401 },
    );
  }

  try {
    const calendars = await listGoogleCalendars();
    return NextResponse.json({ calendars });
  } catch (error) {
    const message =
      error instanceof GoogleApiError
        ? error.message
        : "No se pudieron cargar los calendarios de Google.";
    const status = error instanceof GoogleApiError ? error.status : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
