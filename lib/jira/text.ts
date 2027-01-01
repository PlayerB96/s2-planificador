type AdfNode = {
  type?: string;
  text?: string;
  content?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function adfToPlain(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (!isRecord(value)) return "";

  const node = value as AdfNode;
  const self = typeof node.text === "string" ? node.text : "";
  const children = Array.isArray(node.content)
    ? node.content.map((child) => adfToPlain(child)).filter(Boolean)
    : [];

  if (node.type === "paragraph" || node.type === "heading") {
    return [self, ...children].filter(Boolean).join(" ").trim();
  }

  return [self, ...children].filter(Boolean).join(" ").trim();
}
