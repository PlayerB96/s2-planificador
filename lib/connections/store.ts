import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  ConnectionsStore,
  GoogleAppCredentials,
  GoogleConnection,
  GoogleSelectedSource,
  JiraAppCredentials,
  JiraConnection,
  JiraSelectedSource,
  JiraSite,
  JiraTokenCredentials,
  NotionAppCredentials,
  NotionConnection,
  NotionSelectedSource,
} from "@/types/connections";

const STORE_PATH = path.join(process.cwd(), "data", "connections.json");

const EMPTY_STORE: ConnectionsStore = {
  notionApp: null,
  notionToken: null,
  notion: null,
  jiraApp: null,
  jiraToken: null,
  jira: null,
  googleApp: null,
  google: null,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function parseCredentials(value: unknown): NotionAppCredentials | null {
  if (!isRecord(value)) return null;
  const clientId = readString(value.clientId);
  const clientSecret = readString(value.clientSecret);
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

function parseJiraAppCredentials(value: unknown): JiraAppCredentials | null {
  return parseCredentials(value);
}

function parseGoogleAppCredentials(
  value: unknown,
): GoogleAppCredentials | null {
  return parseCredentials(value);
}

function parseGoogleSelectedSource(
  value: unknown,
): GoogleSelectedSource | null {
  if (!isRecord(value)) return null;
  const id = readString(value.id);
  const name = readString(value.name);
  if (!id || !name) return null;
  return {
    id,
    name,
    url: readString(value.url),
  };
}

function parseJiraTokenCredentials(
  value: unknown,
): JiraTokenCredentials | null {
  if (!isRecord(value)) return null;
  const siteUrl = readString(value.siteUrl);
  const email = readString(value.email);
  const apiToken = readString(value.apiToken);
  if (!siteUrl || !email || !apiToken) return null;
  return { siteUrl, email, apiToken };
}

function parseSelectedSource(value: unknown): NotionSelectedSource | null {
  if (!isRecord(value)) return null;
  const id = readString(value.id);
  const name = readString(value.name);
  if (!id || !name) return null;
  return {
    id,
    name,
    url: readString(value.url),
  };
}

function parseJiraSite(value: unknown): JiraSite | null {
  if (!isRecord(value)) return null;
  const id = readString(value.id);
  const name = readString(value.name);
  const url = readString(value.url);
  if (!id || !name || !url) return null;
  return { id, name, url };
}

function parseJiraSites(value: unknown): JiraSite[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => parseJiraSite(item))
    .filter((item): item is JiraSite => item !== null);
}

function parseJiraSelectedSource(value: unknown): JiraSelectedSource | null {
  if (!isRecord(value)) return null;
  const id = readString(value.id);
  const key = readString(value.key);
  const name = readString(value.name);
  if (!id || !key || !name) return null;
  return {
    id,
    key,
    name,
    url: readString(value.url),
  };
}

function parseNotionConnection(value: unknown): NotionConnection | null {
  if (!isRecord(value)) return null;
  const accessToken = readString(value.accessToken);
  if (!accessToken) return null;

  return {
    accessToken,
    refreshToken: readString(value.refreshToken),
    expiresAt: typeof value.expiresAt === "number" ? value.expiresAt : null,
    botId: readString(value.botId),
    workspaceId: readString(value.workspaceId),
    workspaceName: readString(value.workspaceName),
    workspaceIcon: readString(value.workspaceIcon),
    selectedSource: parseSelectedSource(value.selectedSource),
    authType: value.authType === "token" ? "token" : "oauth",
  };
}

function parseGoogleConnection(value: unknown): GoogleConnection | null {
  if (!isRecord(value)) return null;
  const accessToken = readString(value.accessToken);
  if (!accessToken) return null;

  return {
    accessToken,
    refreshToken: readString(value.refreshToken),
    expiresAt: typeof value.expiresAt === "number" ? value.expiresAt : null,
    email: readString(value.email),
    displayName: readString(value.displayName),
    selectedSource: parseGoogleSelectedSource(value.selectedSource),
    authType: "oauth",
  };
}

function parseJiraConnection(value: unknown): JiraConnection | null {
  if (!isRecord(value)) return null;
  const accessToken = readString(value.accessToken);
  if (!accessToken) return null;

  return {
    accessToken,
    refreshToken: readString(value.refreshToken),
    expiresAt: typeof value.expiresAt === "number" ? value.expiresAt : null,
    email: readString(value.email),
    accountId: readString(value.accountId),
    displayName: readString(value.displayName),
    cloudId: readString(value.cloudId),
    siteUrl: readString(value.siteUrl),
    siteName: readString(value.siteName),
    sites: parseJiraSites(value.sites),
    selectedSource: parseJiraSelectedSource(value.selectedSource),
    authType: value.authType === "token" ? "token" : "oauth",
  };
}

function parseStore(value: unknown): ConnectionsStore {
  if (!isRecord(value)) return { ...EMPTY_STORE };
  const notionApp = parseCredentials(value.notionApp);
  const storedToken = readString(value.notionToken);
  const legacyToken =
    notionApp && isInternalNotionToken(notionApp.clientSecret)
      ? notionApp.clientSecret
      : null;

  return {
    notionApp,
    notionToken: storedToken ?? legacyToken,
    notion: parseNotionConnection(value.notion),
    jiraApp: parseJiraAppCredentials(value.jiraApp),
    jiraToken: parseJiraTokenCredentials(value.jiraToken),
    jira: parseJiraConnection(value.jira),
    googleApp: parseGoogleAppCredentials(value.googleApp),
    google: parseGoogleConnection(value.google),
  };
}

export function isInternalNotionToken(value: string): boolean {
  return value.startsWith("ntn_") || value.startsWith("secret_");
}

export async function readConnections(): Promise<ConnectionsStore> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    return parseStore(JSON.parse(raw) as unknown);
  } catch (error) {
    if (isRecord(error) && error.code === "ENOENT") {
      return { ...EMPTY_STORE };
    }
    throw error;
  }
}

export async function writeConnections(store: ConnectionsStore): Promise<void> {
  await mkdir(path.dirname(STORE_PATH), { recursive: true });
  await writeFile(STORE_PATH, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

export async function saveNotionAppCredentials(
  credentials: NotionAppCredentials,
): Promise<void> {
  const store = await readConnections();
  store.notionApp = credentials;
  await writeConnections(store);
}

export async function saveNotionToken(token: string): Promise<void> {
  const store = await readConnections();
  store.notionToken = token;
  await writeConnections(store);
}

export async function clearNotionSetup(): Promise<void> {
  const store = await readConnections();
  store.notionApp = null;
  store.notionToken = null;
  store.notion = null;
  await writeConnections(store);
}

export async function saveNotionConnection(
  connection: NotionConnection,
): Promise<void> {
  const store = await readConnections();
  store.notion = connection;
  await writeConnections(store);
}

export async function saveNotionSelectedSource(
  source: NotionSelectedSource | null,
): Promise<NotionConnection> {
  const store = await readConnections();
  if (!store.notion) {
    throw new Error("Notion no está vinculado.");
  }
  store.notion = { ...store.notion, selectedSource: source };
  await writeConnections(store);
  return store.notion;
}

export async function clearNotionConnection(): Promise<void> {
  const store = await readConnections();
  store.notion = null;
  await writeConnections(store);
}

export async function saveJiraAppCredentials(
  credentials: JiraAppCredentials,
): Promise<void> {
  const store = await readConnections();
  store.jiraApp = credentials;
  await writeConnections(store);
}

export async function saveJiraTokenCredentials(
  credentials: JiraTokenCredentials,
): Promise<void> {
  const store = await readConnections();
  store.jiraToken = credentials;
  await writeConnections(store);
}

export async function clearJiraSetup(): Promise<void> {
  const store = await readConnections();
  store.jiraApp = null;
  store.jiraToken = null;
  store.jira = null;
  await writeConnections(store);
}

export async function saveJiraConnection(
  connection: JiraConnection,
): Promise<void> {
  const store = await readConnections();
  store.jira = connection;
  await writeConnections(store);
}

export async function saveJiraSelectedSource(
  source: JiraSelectedSource | null,
): Promise<JiraConnection> {
  const store = await readConnections();
  if (!store.jira) {
    throw new Error("Jira no está vinculado.");
  }
  store.jira = { ...store.jira, selectedSource: source };
  await writeConnections(store);
  return store.jira;
}

export async function saveJiraSelectedSite(site: JiraSite): Promise<JiraConnection> {
  const store = await readConnections();
  if (!store.jira) {
    throw new Error("Jira no está vinculado.");
  }
  store.jira = {
    ...store.jira,
    cloudId: site.id,
    siteUrl: site.url,
    siteName: site.name,
    selectedSource: null,
  };
  await writeConnections(store);
  return store.jira;
}

export async function clearJiraConnection(): Promise<void> {
  const store = await readConnections();
  store.jira = null;
  await writeConnections(store);
}

export async function saveGoogleAppCredentials(
  credentials: GoogleAppCredentials,
): Promise<void> {
  const store = await readConnections();
  store.googleApp = credentials;
  await writeConnections(store);
}

export async function clearGoogleSetup(): Promise<void> {
  const store = await readConnections();
  store.googleApp = null;
  store.google = null;
  await writeConnections(store);
}

export async function saveGoogleConnection(
  connection: GoogleConnection,
): Promise<void> {
  const store = await readConnections();
  store.google = connection;
  await writeConnections(store);
}

export async function saveGoogleSelectedSource(
  source: GoogleSelectedSource | null,
): Promise<GoogleConnection> {
  const store = await readConnections();
  if (!store.google) {
    throw new Error("Google Calendar no está vinculado.");
  }
  store.google = { ...store.google, selectedSource: source };
  await writeConnections(store);
  return store.google;
}

export async function clearGoogleConnection(): Promise<void> {
  const store = await readConnections();
  store.google = null;
  await writeConnections(store);
}
