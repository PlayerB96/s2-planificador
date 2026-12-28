export type NotionSelectedSource = {
  id: string;
  name: string;
  url: string | null;
};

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
};

export type ConnectionsStore = {
  notionApp: NotionAppCredentials | null;
  notion: NotionConnection | null;
};

export type NotionProject = {
  id: string;
  name: string;
  url: string | null;
};

export type PublicNotionStatus = {
  configured: boolean;
  connected: boolean;
  workspaceName: string | null;
  workspaceIcon: string | null;
  selectedSource: NotionSelectedSource | null;
  redirectUri: string;
};

export type PublicConnectionsStatus = {
  notion: PublicNotionStatus;
};
