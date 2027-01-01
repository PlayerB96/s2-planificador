import { AccountsApp } from "@/components/AccountsApp";
import { getPublicConnectionsStatus } from "@/lib/connections/status";
import { listGoogleCalendars } from "@/lib/google/calendars";
import { listJiraSpaces } from "@/lib/jira/spaces";
import { listNotionProjects } from "@/lib/notion/projects";
import type {
  GoogleCalendar,
  JiraSpace,
  NotionProject,
} from "@/types/connections";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cuentas",
};

type AccountsPageProps = {
  searchParams: Promise<{
    notion?: string | string[];
    jira?: string | string[];
    google?: string | string[];
  }>;
};

export default async function AccountsPage({ searchParams }: AccountsPageProps) {
  const params = await searchParams;
  const notionNotice = typeof params.notion === "string" ? params.notion : null;
  const jiraNotice = typeof params.jira === "string" ? params.jira : null;
  const googleNotice =
    typeof params.google === "string" ? params.google : null;
  const status = await getPublicConnectionsStatus();

  let initialProjects: NotionProject[] = [];
  if (status.notion.connected) {
    try {
      initialProjects = await listNotionProjects();
    } catch {
      initialProjects = [];
    }
  }

  let initialSpaces: JiraSpace[] = [];
  if (status.jira.connected && status.jira.siteUrl) {
    try {
      initialSpaces = await listJiraSpaces();
    } catch {
      initialSpaces = [];
    }
  }

  let initialCalendars: GoogleCalendar[] = [];
  if (status.google.connected) {
    try {
      initialCalendars = await listGoogleCalendars();
    } catch {
      initialCalendars = [];
    }
  }

  return (
    <AccountsApp
      initialStatus={status}
      initialProjects={initialProjects}
      initialSpaces={initialSpaces}
      initialCalendars={initialCalendars}
      notionNotice={notionNotice}
      jiraNotice={jiraNotice}
      googleNotice={googleNotice}
    />
  );
}
