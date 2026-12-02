import { DiscoveryShell } from "./DiscoveryShell";

/** Route `/` — Discovery Map View (US-01, US-12, US-13). */
export function DiscoveryMapPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return <DiscoveryShell viewMode="map" onNavigate={onNavigate} />;
}
