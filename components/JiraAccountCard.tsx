"use client";

import { FormEvent, useMemo, useState } from "react";
import type {
  JiraSpace,
  PublicConnectionsStatus,
} from "@/types/connections";

type JiraAccountCardProps = {
  status: PublicConnectionsStatus;
  initialSpaces: JiraSpace[];
  onStatusChange: (status: PublicConnectionsStatus) => void;
  onMessage: (message: string | null) => void;
  onError: (error: string | null) => void;
};

export function JiraAccountCard({
  status,
  initialSpaces,
  onStatusChange,
  onMessage,
  onError,
}: JiraAccountCardProps) {
  const [spaces, setSpaces] = useState<JiraSpace[]>(initialSpaces);
  const [selectedId, setSelectedId] = useState(
    status.jira.selectedSource?.id ?? "",
  );
  const [selectedSiteId, setSelectedSiteId] = useState(
    status.jira.sites.find((site) => site.url === status.jira.siteUrl)?.id ?? "",
  );
  const [siteUrl, setSiteUrl] = useState(status.jira.siteUrl ?? "");
  const [email, setEmail] = useState("");
  const [apiToken, setApiToken] = useState("");
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [loadingSpaces, setLoadingSpaces] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedSpace = useMemo(
    () => spaces.find((space) => space.id === selectedId) ?? null,
    [spaces, selectedId],
  );

  const needsSiteChoice =
    status.jira.connected &&
    status.jira.authType === "oauth" &&
    !status.jira.siteUrl &&
    status.jira.sites.length > 1;

  async function loadSpaces() {
    setLoadingSpaces(true);
    onError(null);
    try {
      const response = await fetch("/api/jira/spaces");
      const payload = (await response.json()) as {
        spaces?: JiraSpace[];
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudieron cargar los espacios.");
      }
      setSpaces(payload.spaces ?? []);
    } catch (loadError) {
      onError(
        loadError instanceof Error
          ? loadError.message
          : "No se pudieron cargar los espacios.",
      );
    } finally {
      setLoadingSpaces(false);
    }
  }

  async function connectWithToken(useStored = false) {
    setSaving(true);
    onError(null);
    try {
      const response = await fetch("/api/connections/jira/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          useStored
            ? {}
            : {
                siteUrl,
                email,
                apiToken,
              },
        ),
      });
      const payload = (await response.json()) as PublicConnectionsStatus & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudo vincular Jira.");
      }
      onStatusChange(payload);
      setApiToken("");
      setSiteUrl(payload.jira.siteUrl ?? siteUrl);
      onMessage(
        "Jira quedó vinculado. Elige el espacio cuyas actividades quieres ver.",
      );
      await loadSpaces();
    } catch (saveError) {
      onError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo vincular Jira.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveToken(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await connectWithToken(false);
  }

  async function handleSaveOauth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    onError(null);
    try {
      const response = await fetch("/api/connections/jira/credentials", {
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
        "La conexión OAuth de Jira quedó lista. Ya puedes vincular la cuenta en el navegador.",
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

  async function handleSelectSite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSiteId) {
      onError("Elige un sitio de Jira.");
      return;
    }

    setSaving(true);
    onError(null);
    try {
      const response = await fetch("/api/jira/site", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selectedSiteId }),
      });
      const payload = (await response.json()) as PublicConnectionsStatus & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudo guardar el sitio.");
      }
      onStatusChange(payload);
      setSpaces([]);
      setSelectedId("");
      onMessage("Sitio de Jira guardado. Ahora elige el espacio.");
      await loadSpaces();
    } catch (saveError) {
      onError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo guardar el sitio.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSelectSpace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) {
      onError("Elige un espacio de Jira.");
      return;
    }

    setSaving(true);
    onError(null);
    try {
      const response = await fetch("/api/jira/source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selectedId }),
      });
      const payload = (await response.json()) as PublicConnectionsStatus & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudo guardar el espacio.");
      }
      onStatusChange(payload);
      onMessage(
        `El inbox mostrará tus tickets de ${payload.jira.selectedSource?.name ?? "el espacio elegido"}.`,
      );
    } catch (saveError) {
      onError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo guardar el espacio.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDisconnect() {
    setSaving(true);
    onError(null);
    try {
      const response = await fetch("/api/connections/jira/disconnect", {
        method: "POST",
      });
      const payload = (await response.json()) as PublicConnectionsStatus;
      onStatusChange(payload);
      setSpaces([]);
      setSelectedId("");
      onMessage("La cuenta de Jira se desvinculó.");
    } catch {
      onError("No se pudo desvincular Jira.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    setSaving(true);
    onError(null);
    try {
      const response = await fetch("/api/connections/jira/reset", {
        method: "POST",
      });
      const payload = (await response.json()) as PublicConnectionsStatus;
      onStatusChange(payload);
      setSpaces([]);
      setSelectedId("");
      setSiteUrl("");
      setEmail("");
      setApiToken("");
      setClientId("");
      setClientSecret("");
      onMessage("Se borró la configuración de Jira.");
    } catch {
      onError("No se pudo borrar la configuración de Jira.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="rounded-xl border border-stone-200 bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Jira</h2>
          <p className="mt-1 text-sm text-stone-600">
            Vincula tu cuenta y elige el espacio cuyas actividades quieres ver
            en el inbox.
          </p>
        </div>
        <span
          className={`w-fit shrink-0 whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold ${
            status.jira.connected
              ? "bg-emerald-100 text-emerald-800"
              : "bg-stone-100 text-stone-700"
          }`}
        >
          {status.jira.connected ? "Vinculada" : "Sin vincular"}
        </span>
      </div>

      {!status.jira.connected ? (
        <div className="mt-5 grid gap-5">
          <form className="grid gap-3" onSubmit={handleSaveToken}>
            <p className="text-sm text-stone-700">
              Usa el correo de tu cuenta Atlassian y un token de API. Crea el
              token en{" "}
              <a
                href="https://id.atlassian.com/manage-profile/security/api-tokens"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-stone-900 underline"
              >
                id.atlassian.com
              </a>
              .
            </p>
            <label className="grid gap-1 text-sm text-stone-700">
              Sitio de Jira
              <input
                value={siteUrl}
                onChange={(event) => setSiteUrl(event.target.value)}
                placeholder="https://tu-sitio.atlassian.net"
                className="h-11 rounded-lg border border-stone-300 px-3"
                autoComplete="off"
              />
            </label>
            <label className="grid gap-1 text-sm text-stone-700">
              Correo de Atlassian
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-11 rounded-lg border border-stone-300 px-3"
                autoComplete="username"
              />
            </label>
            <label className="grid gap-1 text-sm text-stone-700">
              Token de la API
              <input
                type="password"
                value={apiToken}
                onChange={(event) => setApiToken(event.target.value)}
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
              {status.jira.hasApiToken ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    void connectWithToken(true);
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
              Tengo una app OAuth de Atlassian
            </summary>
            <form className="mt-4 grid gap-3" onSubmit={handleSaveOauth}>
              <p className="text-sm text-stone-700">
                Usa el Client ID y el Client Secret de tu integración OAuth
                2.0. En permisos añade Jira API con lectura y escritura de
                trabajo, y lectura de usuario. Redirect URI:
              </p>
              <code className="break-all rounded-lg bg-stone-100 px-3 py-2 text-xs text-stone-800">
                {status.jira.redirectUri}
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
              {status.jira.configured && !status.jira.hasApiToken ? (
                <a
                  href="/api/auth/jira"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700"
                >
                  Vincular cuenta de Jira
                </a>
              ) : null}
            </form>
          </details>
        </div>
      ) : null}

      {status.jira.connected ? (
        <div className="mt-5 grid gap-4">
          <p className="text-sm text-stone-700">
            Cuenta:{" "}
            <span className="font-medium text-stone-900">
              {status.jira.displayName ?? "Jira"}
            </span>
          </p>
          {status.jira.siteName ? (
            <p className="text-sm text-stone-700">
              Sitio:{" "}
              <span className="font-medium text-stone-900">
                {status.jira.siteName}
              </span>
            </p>
          ) : (
            <p className="text-sm text-stone-700">
              Todavía no hay un sitio seleccionado.
            </p>
          )}
          {status.jira.selectedSource ? (
            <p className="text-sm text-stone-700">
              Espacio activo:{" "}
              <span className="font-medium text-stone-900">
                {status.jira.selectedSource.name}
              </span>
            </p>
          ) : (
            <p className="text-sm text-stone-700">
              Todavía no hay un espacio seleccionado.
            </p>
          )}

          {needsSiteChoice ? (
            <form className="grid gap-3" onSubmit={handleSelectSite}>
              <fieldset className="grid gap-2">
                <legend className="text-sm font-medium text-stone-800">
                  Sitio de Jira
                </legend>
                {status.jira.sites.map((site) => (
                  <label
                    key={site.id}
                    className="flex items-center gap-3 rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-800"
                  >
                    <input
                      type="radio"
                      name="jira-site"
                      value={site.id}
                      checked={selectedSiteId === site.id}
                      onChange={() => setSelectedSiteId(site.id)}
                    />
                    <span>
                      {site.name} · {site.url.replace("https://", "")}
                    </span>
                  </label>
                ))}
              </fieldset>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-60"
              >
                Usar este sitio
              </button>
            </form>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                void loadSpaces();
              }}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-stone-300 px-4 text-sm font-medium text-stone-800 hover:border-stone-500"
            >
              {loadingSpaces ? "Cargando espacios..." : "Ver espacios"}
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

          {spaces.length > 0 ? (
            <form className="grid gap-3" onSubmit={handleSelectSpace}>
              <fieldset className="grid gap-2">
                <legend className="text-sm font-medium text-stone-800">
                  Espacio de Jira
                </legend>
                {spaces.map((space) => (
                  <label
                    key={space.id}
                    className="flex items-center gap-3 rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-800"
                  >
                    <input
                      type="radio"
                      name="jira-space"
                      value={space.id}
                      checked={selectedId === space.id}
                      onChange={() => setSelectedId(space.id)}
                    />
                    <span>
                      {space.key} · {space.name}
                    </span>
                  </label>
                ))}
              </fieldset>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-60"
              >
                Usar este espacio
              </button>
              {selectedSpace ? (
                <p className="text-xs text-stone-500">
                  Se mostrarán tus tickets pendientes de {selectedSpace.name}.
                </p>
              ) : null}
            </form>
          ) : null}

          {!loadingSpaces &&
          spaces.length === 0 &&
          status.jira.siteUrl &&
          !needsSiteChoice ? (
            <p className="text-sm text-stone-600">
              Todavía no hay espacios visibles. Pulsa Ver espacios para
              cargarlos.
            </p>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
