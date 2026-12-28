import { InboxApp } from "@/components/InboxApp";
import { getPublicConnectionsStatus } from "@/lib/connections/status";
import { getInboxItems } from "@/lib/sources";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [items, connections] = await Promise.all([
    getInboxItems(),
    getPublicConnectionsStatus(),
  ]);

  return <InboxApp initialItems={items} initialConnections={connections} />;
}
