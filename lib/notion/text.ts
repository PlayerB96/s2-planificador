type RichTextItem = {
  plain_text?: string;
};

export function richTextToPlain(value: unknown): string {
  if (!Array.isArray(value)) return "";
  return value
    .map((item) => {
      if (typeof item !== "object" || item === null) return "";
      const text = (item as RichTextItem).plain_text;
      return typeof text === "string" ? text : "";
    })
    .join("")
    .trim();
}

export function notionPageUrl(id: string, url: unknown): string {
  if (typeof url === "string" && url.startsWith("http")) return url;
  return `https://www.notion.so/${id.replaceAll("-", "")}`;
}
