import { DiscoveryShell } from "./DiscoveryShell";

/** Route `/list` — Discovery List Tab (US-23). */
export function DiscoveryListPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return <DiscoveryShell viewMode="list" onNavigate={onNavigate} />;
}
