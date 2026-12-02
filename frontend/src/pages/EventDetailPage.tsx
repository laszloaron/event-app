import { useEffect, useState } from "react";
import { fetchEventDetail } from "../api/events";
import type { EventDetailOut } from "../api/schema";
import { EventCard } from "../components/events/EventCard";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ArrowLeftIcon, CompassIcon } from "../components/ui/Icons";

export interface EventDetailPageProps {
  eventId: number;
  onNavigate: (path: string) => void;
}

/** Route `/events/:id` — Standalone shareable Event Card page (US-11, US-14). */
export function EventDetailPage({ eventId, onNavigate }: EventDetailPageProps) {
  const [event, setEvent] = useState<EventDetailOut | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    void fetchEventDetail(eventId)
      .then((data) => {
        if (!cancelled) setEvent(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Event not found");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  if (loading) {
    return (
      <div className="em-page" style={{ maxWidth: "var(--container-card)" }}>
        <p style={{ color: "var(--text-secondary)" }}>Loading event...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="em-page">
        {error && (
          <div style={{ maxWidth: 480, margin: "0 auto var(--space-4)" }}>
            <AlertBanner tone="danger">{error}</AlertBanner>
          </div>
        )}
        <EmptyState
          icon={<CompassIcon size={22} />}
          title="Event not found"
          description="This event link may be unavailable or private."
          action={
            <Button variant="primary" size="md" onClick={() => onNavigate("/")}>
              Back to map
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="em-page" style={{ maxWidth: "var(--container-card)" }}>
      <div style={{ marginBottom: "var(--space-3)" }}>
        <Button variant="ghost" size="sm" onClick={() => onNavigate("/")}>
          <ArrowLeftIcon size={16} />
          <span>Back to map</span>
        </Button>
      </div>
      <EventCard
        event={event}
        standalone
        onNavigate={onNavigate}
        onEventUpdated={setEvent}
      />
    </div>
  );
}
