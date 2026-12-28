import { AccountsApp } from "@/components/AccountsApp";
import { getPublicConnectionsStatus } from "@/lib/connections/status";
import { listNotionProjects } from "@/lib/notion/projects";
import type { NotionProject } from "@/types/connections";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cuentas",
};

type AccountsPageProps = {
  searchParams: Promise<{ notion?: string | string[] }>;
};

export default async function AccountsPage({ searchParams }: AccountsPageProps) {
  const params = await searchParams;
  const notice = typeof params.notion === "string" ? params.notion : null;
  const status = await getPublicConnectionsStatus();

  let initialProjects: NotionProject[] = [];
  if (status.notion.connected) {
    try {
      initialProjects = await listNotionProjects();
    } catch {
      initialProjects = [];
    }
  }

  return (
    <AccountsApp
      initialStatus={status}
      initialProjects={initialProjects}
      notice={notice}
    />
  );
}
