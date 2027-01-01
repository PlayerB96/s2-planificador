import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const STORE_PATH = path.join(process.cwd(), "data", "completed.json");

type CompletedStore = {
  ids: string[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function readStore(): Promise<CompletedStore> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed) || !Array.isArray(parsed.ids)) {
      return { ids: [] };
    }
    return {
      ids: parsed.ids.filter((id): id is string => typeof id === "string"),
    };
  } catch {
    return { ids: [] };
  }
}

export async function readLocalCompletedIds(): Promise<Set<string>> {
  const store = await readStore();
  return new Set(store.ids);
}

export async function markLocalCompleted(id: string): Promise<void> {
  const store = await readStore();
  if (!store.ids.includes(id)) {
    store.ids.push(id);
  }
  await mkdir(path.dirname(STORE_PATH), { recursive: true });
  await writeFile(STORE_PATH, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}
