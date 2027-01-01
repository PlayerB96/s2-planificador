export type NotionSelectedSource = {
  id: string;
  name: string;
  url: string | null;
};

export type NotionAuthType = "oauth" | "token";

export type NotionAppCredentials = {
  clientId: string;
  clientSecret: string;
};

export type NotionConnection = {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number | null;
  botId: string | null;
  workspaceId: string | null;
  workspaceName: string | null;
  workspaceIcon: string | null;
  selectedSource: NotionSelectedSource | null;
  authType: NotionAuthType;
};

export type JiraAuthType = "oauth" | "token";

export type JiraAppCredentials = {
  clientId: string;
  clientSecret: string;
};

export type JiraTokenCredentials = {
  siteUrl: string;
  email: string;
  apiToken: string;
};

export type JiraSite = {
  id: string;
  name: string;
  url: string;
};

export type JiraSelectedSource = {
  id: string;
  key: string;
  name: string;
  url: string | null;
};

export type JiraConnection = {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number | null;
  email: string | null;
  accountId: string | null;
  displayName: string | null;
  cloudId: string | null;
  siteUrl: string | null;
  siteName: string | null;
  sites: JiraSite[];
  selectedSource: JiraSelectedSource | null;
  authType: JiraAuthType;
};

export type ConnectionsStore = {
  notionApp: NotionAppCredentials | null;
  notionToken: string | null;
  notion: NotionConnection | null;
  jiraApp: JiraAppCredentials | null;
  jiraToken: JiraTokenCredentials | null;
  jira: JiraConnection | null;
  googleApp: GoogleAppCredentials | null;
  google: GoogleConnection | null;
};

export type GoogleAuthType = "oauth";

export type GoogleAppCredentials = {
  clientId: string;
  clientSecret: string;
};

export type GoogleSelectedSource = {
  id: string;
  name: string;
  url: string | null;
};

export type GoogleConnection = {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number | null;
  email: string | null;
  displayName: string | null;
  selectedSource: GoogleSelectedSource | null;
  authType: GoogleAuthType;
};

export type NotionProject = {
  id: string;
  name: string;
  url: string | null;
};

export type GoogleCalendar = {
  id: string;
  name: string;
  url: string | null;
  primary: boolean;
};

export type JiraSpace = {
  id: string;
  key: string;
  name: string;
  url: string | null;
};

export type PublicNotionStatus = {
  configured: boolean;
  connected: boolean;
  authType: NotionAuthType | null;
  hasInternalToken: boolean;
  workspaceName: string | null;
  workspaceIcon: string | null;
  selectedSource: NotionSelectedSource | null;
  redirectUri: string;
};

export type PublicJiraStatus = {
  configured: boolean;
  connected: boolean;
  authType: JiraAuthType | null;
  hasApiToken: boolean;
  displayName: string | null;
  siteName: string | null;
  siteUrl: string | null;
  sites: JiraSite[];
  selectedSource: JiraSelectedSource | null;
  redirectUri: string;
};

export type PublicGoogleStatus = {
  configured: boolean;
  connected: boolean;
  authType: GoogleAuthType | null;
  email: string | null;
  displayName: string | null;
  selectedSource: GoogleSelectedSource | null;
  redirectUri: string;
};

export type PublicConnectionsStatus = {
  notion: PublicNotionStatus;
  jira: PublicJiraStatus;
  google: PublicGoogleStatus;
};
