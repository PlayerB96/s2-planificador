"use client";

import { FormEvent, useMemo, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { GoogleCalendarAccountCard } from "@/components/GoogleCalendarAccountCard";
import { JiraAccountCard } from "@/components/JiraAccountCard";
import type {
  GoogleCalendar,
  JiraSpace,
  NotionProject,
  PublicConnectionsStatus,
} from "@/types/connections";

type AccountsAppProps = {
  initialStatus: PublicConnectionsStatus;
  initialProjects: NotionProject[];
  initialSpaces: JiraSpace[];
  initialCalendars: GoogleCalendar[];
  notionNotice: string | null;
  jiraNotice: string | null;
  googleNotice: string | null;
};

function notionNoticeText(notice: string | null): string | null {
  switch (notice) {
    case "conectado":
      return "La cuenta de Notion quedó vinculada. Elige el proyecto que quieres mostrar.";
    case "cancelado":
      return "La vinculación con Notion se canceló.";
    case "error":
      return "No se pudo vincular Notion. Revisa la configuración e inténtalo de nuevo.";
    case "falta-configuracion":
    case "token-interno":
      return "Esa conexión de Notion usa un token de API, no un ID de cliente OAuth. Vincúlala con el token.";
    default:
      return null;
  }
}

function jiraNoticeText(notice: string | null): string | null {
  switch (notice) {
    case "conectado":
      return "La cuenta de Jira quedó vinculada. Elige el espacio cuyas actividades quieres mostrar.";
    case "cancelado":
      return "La vinculación con Jira se canceló.";
    case "error":
      return "No se pudo vincular Jira. Revisa la configuración e inténtalo de nuevo.";
    case "falta-configuracion":
      return "Guarda el Client ID y el Client Secret de Jira antes de vincular la cuenta.";
    default:
      return null;
  }
}

function googleNoticeText(notice: string | null): string | null {
  switch (notice) {
    case "conectado":
      return "La cuenta de Google Calendar quedó vinculada. Elige el calendario cuyas reuniones quieres mostrar.";
    case "cancelado":
      return "La vinculación con Google Calendar se canceló.";
    case "error":
      return "No se pudo vincular Google Calendar. Revisa la configuración e inténtalo de nuevo.";
    case "falta-configuracion":
      return "Guarda el Client ID y el Client Secret de Google antes de vincular la cuenta.";
    default:
      return null;
  }
}

export function AccountsApp({
  initialStatus,
  initialProjects,
  initialSpaces,
  initialCalendars,
  notionNotice,
  jiraNotice,
  googleNotice,
}: AccountsAppProps) {
  const [status, setStatus] = useState(initialStatus);
  const [projects, setProjects] = useState<NotionProject[]>(initialProjects);
  const [selectedId, setSelectedId] = useState(
    initialStatus.notion.selectedSource?.id ?? "",
  );
  const [token, setToken] = useState("");
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [message, setMessage] = useState<string | null>(
    notionNoticeText(notionNotice) ??
      jiraNoticeText(jiraNotice) ??
      googleNoticeText(googleNotice),
  );
  const [error, setError] = useState<string | null>(null);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedId) ?? null,
    [projects, selectedId],
  );

  async function loadProjects() {
    setLoadingProjects(true);
    setError(null);
    try {
      const response = await fetch("/api/notion/projects");
      const payload = (await response.json()) as {
        projects?: NotionProject[];
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudieron cargar los proyectos.");
      }
      setProjects(payload.projects ?? []);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "No se pudieron cargar los proyectos.",
      );
    } finally {
      setLoadingProjects(false);
    }
  }

  async function connectWithToken(nextToken?: string) {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/connections/notion/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextToken ? { token: nextToken } : {}),
      });
      const payload = (await response.json()) as PublicConnectionsStatus & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudo vincular Notion.");
      }
      setStatus(payload);
      setToken("");
      setMessage(
        "Notion quedó vinculado con el token de la API. Comparte el proyecto con la conexión y elígelo abajo.",
      );
      await loadProjects();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo vincular Notion.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveToken(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await connectWithToken(token);
  }

  async function handleSaveOauth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/connections/notion/credentials", {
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
      setStatus(payload);
      setClientSecret("");
      if (payload.notion.connected) {
        setMessage(
          "Notion quedó vinculado con el token de la API. Comparte el proyecto con la conexión y elígelo abajo.",
        );
        await loadProjects();
      } else {
        setMessage("La conexión OAuth quedó lista. Ya puedes vincular la cuenta en el navegador.");
      }
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo guardar la configuración.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSelectProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) {
      setError("Elige un proyecto de Notion.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/notion/source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selectedId }),
      });
      const payload = (await response.json()) as PublicConnectionsStatus & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudo guardar el proyecto.");
      }
      setStatus(payload);
      setMessage(
        `El inbox mostrará las actividades de ${payload.notion.selectedSource?.name ?? "el proyecto elegido"}.`,
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo guardar el proyecto.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDisconnect() {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/connections/notion/disconnect", {
        method: "POST",
      });
      const payload = (await response.json()) as PublicConnectionsStatus;
      setStatus(payload);
      setProjects([]);
      setSelectedId("");
      setMessage("La cuenta de Notion se desvinculó.");
    } catch {
      setError("No se pudo desvincular Notion.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/connections/notion/reset", {
        method: "POST",
      });
      const payload = (await response.json()) as PublicConnectionsStatus;
      setStatus(payload);
      setProjects([]);
      setSelectedId("");
      setToken("");
      setClientId("");
      setClientSecret("");
      setMessage("Se borró la configuración de Notion.");
    } catch {
      setError("No se pudo borrar la configuración de Notion.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-full bg-stone-50">
      <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10">
        <AppNav current="cuentas" />
        <header>
          <p className="text-sm font-medium uppercase tracking-wide text-stone-500">
            Integraciones
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-stone-900">
            Cuentas
          </h1>
          <p className="mt-1 text-base text-stone-600">
            Vincula tus cuentas y elige de dónde salen las actividades del inbox.
          </p>
        </header>

        {message ? (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {message}
          </p>
        ) : null}
        {error ? (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
            {error}
          </p>
        ) : null}

        <section className="grid gap-4">
          <article className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-stone-900">Notion</h2>
                <p className="mt-1 text-sm text-stone-600">
                  Si creaste una conexión interna, usa el token de la API. El
                  acceso desde el navegador solo funciona con una conexión OAuth
                  pública.
                </p>
              </div>
              <span
                className={`w-fit shrink-0 whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold ${
                  status.notion.connected
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-stone-100 text-stone-700"
                }`}
              >
                {status.notion.connected ? "Vinculada" : "Sin vincular"}
              </span>
            </div>

            {!status.notion.connected ? (
              <div className="mt-5 grid gap-5">
                <form className="grid gap-3" onSubmit={handleSaveToken}>
                  <p className="text-sm text-stone-700">
                    Pega el token de la API de tu conexión interna. En Notion
                    aparece como Internal Integration Secret o Installation
                    access token, y suele empezar por ntn_.
                  </p>
                  <label className="grid gap-1 text-sm text-stone-700">
                    Token de la API
                    <input
                      type="password"
                      value={token}
                      onChange={(event) => setToken(event.target.value)}
                      className="h-11 rounded-lg border border-stone-300 px-3"
                      autoComplete="off"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-60"
                    >
                      Vincular con token
                    </button>
                    {status.notion.hasInternalToken ? (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => {
                          void connectWithToken();
                        }}
                        className="inline-flex h-11 items-center justify-center rounded-lg border border-stone-300 px-4 text-sm font-medium text-stone-800 hover:border-stone-500 disabled:opacity-60"
                      >
                        Usar el token ya guardado
                      </button>
                    ) : null}
                  </div>
                </form>

                <details className="rounded-lg border border-stone-200 p-4">
                  <summary className="cursor-pointer text-sm font-medium text-stone-800">
                    Tengo una conexión OAuth pública
                  </summary>
                  <form className="mt-4 grid gap-3" onSubmit={handleSaveOauth}>
                    <p className="text-sm text-stone-700">
                      Usa el OAuth Client ID y el OAuth Client Secret. El token
                      de la API no sirve para este flujo. Redirect URI:
                    </p>
                    <code className="break-all rounded-lg bg-stone-100 px-3 py-2 text-xs text-stone-800">
                      {status.notion.redirectUri}
                    </code>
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
                    {status.notion.configured && !status.notion.hasInternalToken ? (
                      <a
                        href="/api/auth/notion"
                        className="inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700"
                      >
                        Vincular cuenta de Notion
                      </a>
                    ) : null}
                  </form>
                </details>
              </div>
            ) : null}

            {status.notion.connected ? (
              <div className="mt-5 grid gap-4">
                <p className="text-sm text-stone-700">
                  Espacio de trabajo:{" "}
                  <span className="font-medium text-stone-900">
                    {status.notion.workspaceName ?? "Notion"}
                  </span>
                </p>
                {status.notion.selectedSource ? (
                  <p className="text-sm text-stone-700">
                    Proyecto activo:{" "}
                    <span className="font-medium text-stone-900">
                      {status.notion.selectedSource.name}
                    </span>
                  </p>
                ) : (
                  <p className="text-sm text-stone-700">
                    Todavía no hay un proyecto seleccionado.
                  </p>
                )}

                <div className="rounded-lg bg-stone-50 px-4 py-3 text-sm text-stone-700">
                  En Notion, abre el proyecto, pulsa •••, entra en Conexiones y
                  añade la conexión planificador. Después pulsa Ver proyectos.
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void loadProjects();
                    }}
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-stone-300 px-4 text-sm font-medium text-stone-800 hover:border-stone-500"
                  >
                    {loadingProjects ? "Cargando proyectos..." : "Ver proyectos"}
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

                {projects.length > 0 ? (
                  <form className="grid gap-3" onSubmit={handleSelectProject}>
                    <fieldset className="grid gap-2">
                      <legend className="text-sm font-medium text-stone-800">
                        Proyecto de Notion
                      </legend>
                      {projects.map((project) => (
                        <label
                          key={project.id}
                          className="flex items-center gap-3 rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-800"
                        >
                          <input
                            type="radio"
                            name="notion-project"
                            value={project.id}
                            checked={selectedId === project.id}
                            onChange={() => setSelectedId(project.id)}
                          />
                          <span>{project.name}</span>
                        </label>
                      ))}
                    </fieldset>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-60"
                    >
                      Usar este proyecto
                    </button>
                    {selectedProject ? (
                      <p className="text-xs text-stone-500">
                        Se mostrarán las actividades pendientes de{" "}
                        {selectedProject.name}.
                      </p>
                    ) : null}
                  </form>
                ) : null}

                {!loadingProjects && projects.length === 0 ? (
                  <p className="text-sm text-stone-600">
                    Todavía no hay proyectos visibles. Comparte la base de datos
                    con la conexión y vuelve a pulsar Ver proyectos.
                  </p>
                ) : null}
              </div>
            ) : null}
          </article>

          <GoogleCalendarAccountCard
            status={status}
            initialCalendars={initialCalendars}
            onStatusChange={setStatus}
            onMessage={setMessage}
            onError={setError}
          />

          <JiraAccountCard
            status={status}
            initialSpaces={initialSpaces}
            onStatusChange={setStatus}
            onMessage={setMessage}
            onError={setError}
          />
        </section>
      </main>
    </div>
  );
}
