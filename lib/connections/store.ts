import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  ConnectionsStore,
  NotionAppCredentials,
  NotionConnection,
  NotionSelectedSource,
} from "@/types/connections";

const STORE_PATH = path.join(process.cwd(), "data", "connections.json");

const EMPTY_STORE: ConnectionsStore = {
  notionApp: null,
  notion: null,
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
  };
}

function parseStore(value: unknown): ConnectionsStore {
  if (!isRecord(value)) return { ...EMPTY_STORE };
  return {
    notionApp: parseCredentials(value.notionApp),
    notion: parseNotionConnection(value.notion),
  };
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
