"use client";

import { FormEvent, useMemo, useState } from "react";
import { AppNav } from "@/components/AppNav";
import type {
  NotionProject,
  PublicConnectionsStatus,
} from "@/types/connections";

type AccountsAppProps = {
  initialStatus: PublicConnectionsStatus;
  initialProjects: NotionProject[];
  notice: string | null;
};

function noticeText(notice: string | null): string | null {
  switch (notice) {
    case "conectado":
      return "La cuenta de Notion quedó vinculada. Elige el proyecto que quieres mostrar.";
    case "cancelado":
      return "La vinculación con Notion se canceló.";
    case "error":
      return "No se pudo vincular Notion. Revisa la configuración e inténtalo de nuevo.";
    case "falta-configuracion":
      return "Primero guarda el Client ID y el Client Secret de tu conexión de Notion.";
    default:
      return null;
  }
}

export function AccountsApp({
  initialStatus,
  initialProjects,
  notice,
}: AccountsAppProps) {
  const [status, setStatus] = useState(initialStatus);
  const [projects, setProjects] = useState<NotionProject[]>(initialProjects);
  const [selectedId, setSelectedId] = useState(
    initialStatus.notion.selectedSource?.id ?? "",
  );
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [message, setMessage] = useState<string | null>(noticeText(notice));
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

  async function handleSaveCredentials(event: FormEvent<HTMLFormElement>) {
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
      setMessage("La conexión de Notion quedó lista. Ya puedes vincular la cuenta.");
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

  return (
    <div className="min-h-full bg-stone-50">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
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

        <section className="grid gap-4 lg:grid-cols-3">
          <article className="rounded-xl border border-stone-200 bg-white p-5 lg:col-span-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-stone-900">Notion</h2>
                <p className="mt-1 text-sm text-stone-600">
                  Conecta tu cuenta desde el navegador y elige el proyecto general
                  cuyas actividades quieres ver.
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-1 text-xs font-semibold ${
                  status.notion.connected
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-stone-100 text-stone-700"
                }`}
              >
                {status.notion.connected ? "Vinculada" : "Sin vincular"}
              </span>
            </div>

            {!status.notion.configured ? (
              <form className="mt-5 grid gap-3" onSubmit={handleSaveCredentials}>
                <p className="text-sm text-stone-700">
                  Crea una conexión OAuth en el portal de desarrolladores de
                  Notion y pega aquí sus datos. Usa esta URI de redirección:
                </p>
                <code className="break-all rounded-lg bg-stone-100 px-3 py-2 text-xs text-stone-800">
                  {status.notion.redirectUri}
                </code>
                <a
                  href="https://app.notion.com/developers/connections"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-stone-900 underline"
                >
                  Abrir portal de conexiones de Notion
                </a>
                <label className="grid gap-1 text-sm text-stone-700">
                  Client ID
                  <input
                    value={clientId}
                    onChange={(event) => setClientId(event.target.value)}
                    className="h-11 rounded-lg border border-stone-300 px-3"
                    autoComplete="off"
                  />
                </label>
                <label className="grid gap-1 text-sm text-stone-700">
                  Client Secret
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
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-60"
                >
                  Guardar configuración
                </button>
              </form>
            ) : null}

            {status.notion.configured && !status.notion.connected ? (
              <div className="mt-5">
                <a
                  href="/api/auth/notion"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700"
                >
                  Vincular cuenta de Notion
                </a>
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
                    Pulsa Ver proyectos. Si la lista sale vacía, comparte las
                    bases de datos con la conexión de Notion.
                  </p>
                ) : null}
              </div>
            ) : null}
          </article>

          <div className="grid gap-4">
            <article className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="text-lg font-semibold text-stone-900">
                Google Calendar
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                La vinculación de esta cuenta se añadirá en el mismo apartado.
              </p>
              <button
                type="button"
                disabled
                className="mt-4 inline-flex h-11 items-center justify-center rounded-lg border border-stone-200 px-4 text-sm font-medium text-stone-400"
              >
                Próximamente
              </button>
            </article>
            <article className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="text-lg font-semibold text-stone-900">Jira</h2>
              <p className="mt-1 text-sm text-stone-600">
                La vinculación de esta cuenta se añadirá en el mismo apartado.
              </p>
              <button
                type="button"
                disabled
                className="mt-4 inline-flex h-11 items-center justify-center rounded-lg border border-stone-200 px-4 text-sm font-medium text-stone-400"
              >
                Próximamente
              </button>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
