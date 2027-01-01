import { readConnections } from "@/lib/connections/store";
import { notionRequest, NotionApiError } from "@/lib/notion/client";
import {
  COMPLETED_STATUS,
  findNotionPropertyEntry,
} from "@/lib/notion/map";

type NotionOption = {
  id?: string;
  name?: string;
};

type NotionSchemaProperty = {
  type?: string;
  status?: {
    options?: NotionOption[];
    groups?: Array<{ name?: string; option_ids?: string[] }>;
  };
  select?: {
    options?: NotionOption[];
  };
};

type NotionPage = {
  properties?: Record<
    string,
    {
      type?: string;
      status?: { name?: string } | null;
      select?: { name?: string } | null;
      checkbox?: boolean;
    }
  >;
};

type DataSourceResponse = {
  properties?: Record<string, NotionSchemaProperty>;
};

function pickCompletedOption(
  options: NotionOption[],
  groups?: Array<{ name?: string; option_ids?: string[] }>,
): string | null {
  const named = options.find(
    (option) => option.name && COMPLETED_STATUS.test(option.name),
  );
  if (named?.name) return named.name;

  const completeGroup = groups?.find((group) =>
    /complete|complet/i.test(group.name ?? ""),
  );
  if (!completeGroup?.option_ids?.length) return null;

  const grouped = options.find(
    (option) => option.id && completeGroup.option_ids?.includes(option.id),
  );
  return grouped?.name ?? null;
}

export async function completeNotionPage(pageId: string): Promise<void> {
  const store = await readConnections();
  const sourceId = store.notion?.selectedSource?.id;
  if (!store.notion || !sourceId) {
    throw new NotionApiError(
      "Elige un proyecto de Notion antes de completar la actividad.",
      400,
    );
  }

  try {
    const page = await notionRequest<NotionPage>(
      `/pages/${encodeURIComponent(pageId)}`,
    );
    const properties = page.properties ?? {};
    const statusEntry = findNotionPropertyEntry(
      properties,
      ["Estado", "Status"],
      ["status", "select", "checkbox"],
    );

    if (!statusEntry) {
      throw new NotionApiError(
        "Esta actividad de Notion no tiene una propiedad de estado.",
        400,
      );
    }

    const [propertyName, property] = statusEntry;
    let payload: Record<string, unknown>;

    if (property.type === "checkbox") {
      payload = { checkbox: true };
    } else {
      const dataSource = await notionRequest<DataSourceResponse>(
        `/data_sources/${encodeURIComponent(sourceId)}`,
      );
      const schema = dataSource.properties?.[propertyName];
      const completedName =
        property.type === "status"
          ? pickCompletedOption(
              schema?.status?.options ?? [],
              schema?.status?.groups,
            )
          : pickCompletedOption(schema?.select?.options ?? []);

      if (!completedName) {
        throw new NotionApiError(
          "No encontré un estado de completado en Notion. Usa Hecho, Done, Completado o Cerrado.",
          400,
        );
      }

      payload =
        property.type === "status"
          ? { status: { name: completedName } }
          : { select: { name: completedName } };
    }

    await notionRequest(`/pages/${encodeURIComponent(pageId)}`, {
      method: "PATCH",
      body: JSON.stringify({
        properties: {
          [propertyName]: payload,
        },
      }),
    });
  } catch (error) {
    if (error instanceof NotionApiError && error.status === 403) {
      throw new NotionApiError(
        "Notion no tiene permiso para actualizar páginas. Revisa las capacidades de la conexión.",
        403,
      );
    }
    throw error;
  }
}
