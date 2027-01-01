import Image from "next/image";
import type { PendingSource } from "@/types/pending";

const SOURCE_ICONS: Record<PendingSource, { src: string }> = {
  calendar: { src: "/icons/google-calendar.svg" },
  jira: { src: "/icons/jira.svg" },
  notion: { src: "/icons/notion.svg" },
};

type SourceIconProps = {
  source: PendingSource;
  size?: number;
};

export function SourceIcon({ source, size = 18 }: SourceIconProps) {
  const icon = SOURCE_ICONS[source];

  return (
    <Image
      src={icon.src}
      alt=""
      width={size}
      height={size}
      unoptimized
      className="inline-block shrink-0"
      aria-hidden="true"
    />
  );
}
