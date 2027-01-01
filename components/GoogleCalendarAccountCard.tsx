"use client";

import { FormEvent, useMemo, useState } from "react";
import type {
  GoogleCalendar,
  PublicConnectionsStatus,
} from "@/types/connections";

type GoogleCalendarAccountCardProps = {
  status: PublicConnectionsStatus;
  initialCalendars: GoogleCalendar[];
  onStatusChange: (status: PublicConnectionsStatus) => void;
  onMessage: (message: string | null) => void;
  onError: (error: string | null) => void;
};

export function GoogleCalendarAccountCard({
  status,
  initialCalendars = [],
  onStatusChange,
  onMessage,
  onError,
}: GoogleCalendarAccountCardProps) {
  const [calendars, setCalendars] = useState<GoogleCalendar[]>(
    initialCalendars ?? [],
  );
  const [selectedId, setSelectedId] = useState(
    status.google.selectedSource?.id ?? "",
  );
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [loadingCalendars, setLoadingCalendars] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copiedUri, setCopiedUri] = useState(false);

  async function copyRedirectUri() {
    const uri = status.google.redirectUri;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(uri);
      } else {
        throw new Error("clipboard-unavailable");
      }
      setCopiedUri(true);
      window.setTimeout(() => setCopiedUri(false), 2000);
    } catch {
      const field = document.createElement("textarea");
      field.value = uri;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(field);
      if (!copied) {
        onError("No se pudo copiar la Redirect URI.");
        return;
      }
      setCopiedUri(true);
      window.setTimeout(() => setCopiedUri(false), 2000);
    }
  }

  const selectedCalendar = useMemo(
    () => calendars.find((calendar) => calendar.id === selectedId) ?? null,
    [calendars, selectedId],
  );

  async function loadCalendars() {
    setLoadingCalendars(true);
    onError(null);
    try {
      const response = await fetch("/api/google/calendars");
      const payload = (await response.json()) as {
        calendars?: GoogleCalendar[];
        error?: string;
      };
      if (!response.ok) {
        throw new Error(
          payload.error ?? "No se pudieron cargar los calendarios.",
        );
      }
      setCalendars(payload.calendars ?? []);
    } catch (loadError) {
      onError(
        loadError instanceof Error
          ? loadError.message
          : "No se pudieron cargar los calendarios.",
      );
    } finally {
      setLoadingCalendars(false);
    }
  }

  async function handleSaveOauth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    onError(null);
    try {
      const response = await fetch("/api/connections/google/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, clientSecret }),
      });
      const payload = (await response.json()) as PublicConnectionsStatus & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudo guardar la configuración.");
      }
      onStatusChange(payload);
      setClientSecret("");
      onMessage(
        "La conexión OAuth de Google quedó lista. Ya puedes vincular la cuenta en el navegador.",
      );
    } catch (saveError) {
      onError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo guardar la configuración.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSelectCalendar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) {
      onError("Elige un calendario de Google.");
      return;
    }

    setSaving(true);
    onError(null);
    try {
      const response = await fetch("/api/google/source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selectedId }),
      });
      const payload = (await response.json()) as PublicConnectionsStatus & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudo guardar el calendario.");
      }
      onStatusChange(payload);
      onMessage(
        `El inbox mostrará las reuniones de ${payload.google.selectedSource?.name ?? "el calendario elegido"}.`,
      );
    } catch (saveError) {
      onError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo guardar el calendario.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDisconnect() {
    setSaving(true);
    onError(null);
    try {
      const response = await fetch("/api/connections/google/disconnect", {
        method: "POST",
      });
      const payload = (await response.json()) as PublicConnectionsStatus;
      onStatusChange(payload);
      setCalendars([]);
      setSelectedId("");
      onMessage("La cuenta de Google Calendar se desvinculó.");
    } catch {
      onError("No se pudo desvincular Google Calendar.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    setSaving(true);
    onError(null);
    try {
      const response = await fetch("/api/connections/google/reset", {
        method: "POST",
      });
      const payload = (await response.json()) as PublicConnectionsStatus;
      onStatusChange(payload);
      setCalendars([]);
      setSelectedId("");
      setClientId("");
      setClientSecret("");
      onMessage("Se borró la configuración de Google Calendar.");
    } catch {
      onError("No se pudo borrar la configuración de Google Calendar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="rounded-xl border border-stone-200 bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">
            Google Calendar
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Vincula tu cuenta y elige el calendario cuyas reuniones quieres ver
            en el inbox.
          </p>
        </div>
        <span
          className={`w-fit shrink-0 whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold ${
            status.google.connected
              ? "bg-emerald-100 text-emerald-800"
              : "bg-stone-100 text-stone-700"
          }`}
        >
          {status.google.connected ? "Vinculada" : "Sin vincular"}
        </span>
      </div>

      {!status.google.connected ? (
        <div className="mt-5 grid gap-5">
          <form className="grid gap-3" onSubmit={handleSaveOauth}>
            <div className="grid gap-2 text-sm text-stone-700">
              <p>
                En{" "}
                <a
                  href="https://console.cloud.google.com/apis/credentials"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-stone-900 underline"
                >
                  Google Cloud
                </a>{" "}
                el cliente tiene que ser de tipo Aplicación web. En
                Authorized redirect URIs pega exactamente esta dirección:
              </p>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <code className="break-all rounded-lg bg-stone-100 px-3 py-2 text-xs text-stone-800">
                  {status.google.redirectUri}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    void copyRedirectUri();
                  }}
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg border border-stone-300 px-4 text-sm font-medium text-stone-800 hover:border-stone-500"
                >
                  {copiedUri ? "Copiada" : "Copiar URI"}
                </button>
              </div>
              <p>
                En Authorized JavaScript origins añade{" "}
                <code className="rounded bg-stone-100 px-1 py-0.5 text-xs">
                  http://localhost:3000
                </code>
                . Activa la API de Google Calendar y agrega tu correo como
                usuario de prueba.
              </p>
            </div>
            <label className="grid gap-1 text-sm text-stone-700">
              OAuth Client ID
              <input
                value={clientId}
                onChange={(event) => setClientId(event.target.value)}
                className="h-11 rounded-lg border border-stone-300 px-3"
                autoComplete="off"
              />
            </label>
            <label className="grid gap-1 text-sm text-stone-700">
              OAuth Client Secret
              <input
                type="password"
                value={clientSecret}
                onChange={(event) => setClientSecret(event.target.value)}
                className="h-11 rounded-lg border border-stone-300 px-3"
                autoComplete="off"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-stone-300 px-4 text-sm font-medium text-stone-800 hover:border-stone-500 disabled:opacity-60"
            >
              Guardar OAuth
            </button>
            {status.google.configured ? (
              <div className="flex flex-wrap gap-2">
                <a
                  href="/api/auth/google"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700"
                >
                  Vincular cuenta de Google Calendar
                </a>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    void handleReset();
                  }}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-stone-300 px-4 text-sm font-medium text-stone-800 hover:border-stone-500 disabled:opacity-60"
                >
                  Cambiar configuración
                </button>
              </div>
            ) : null}
          </form>
        </div>
      ) : null}

      {status.google.connected ? (
        <div className="mt-5 grid gap-4">
          <p className="text-sm text-stone-700">
            Cuenta:{" "}
            <span className="font-medium text-stone-900">
              {status.google.email ??
                status.google.displayName ??
                "Google Calendar"}
            </span>
          </p>
          {status.google.selectedSource ? (
            <p className="text-sm text-stone-700">
              Calendario activo:{" "}
              <span className="font-medium text-stone-900">
                {status.google.selectedSource.name}
              </span>
            </p>
          ) : (
            <p className="text-sm text-stone-700">
              Todavía no hay un calendario seleccionado.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                void loadCalendars();
              }}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-stone-300 px-4 text-sm font-medium text-stone-800 hover:border-stone-500"
            >
              {loadingCalendars ? "Cargando calendarios..." : "Ver calendarios"}
            </button>
            <button
              type="button"
              onClick={() => {
                void handleDisconnect();
              }}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-stone-300 px-4 text-sm font-medium text-stone-800 hover:border-stone-500"
            >
              Desvincular
            </button>
            <button
              type="button"
              onClick={() => {
                void handleReset();
              }}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-stone-300 px-4 text-sm font-medium text-stone-800 hover:border-stone-500"
            >
              Cambiar configuración
            </button>
          </div>

          {calendars.length > 0 ? (
            <form className="grid gap-3" onSubmit={handleSelectCalendar}>
              <fieldset className="grid gap-2">
                <legend className="text-sm font-medium text-stone-800">
                  Calendario de Google
                </legend>
                {calendars.map((calendar) => (
                  <label
                    key={calendar.id}
                    className="flex items-center gap-3 rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-800"
                  >
                    <input
                      type="radio"
                      name="google-calendar"
                      value={calendar.id}
                      checked={selectedId === calendar.id}
                      onChange={() => setSelectedId(calendar.id)}
                    />
                    <span>
                      {calendar.name}
                      {calendar.primary ? " · Principal" : ""}
                    </span>
                  </label>
                ))}
              </fieldset>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-60"
              >
                Usar este calendario
              </button>
              {selectedCalendar ? (
                <p className="text-xs text-stone-500">
                  Se mostrarán las reuniones de {selectedCalendar.name}.
                </p>
              ) : null}
            </form>
          ) : null}

          {!loadingCalendars && calendars.length === 0 ? (
            <p className="text-sm text-stone-600">
              Todavía no hay calendarios visibles. Pulsa Ver calendarios para
              cargarlos.
            </p>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
