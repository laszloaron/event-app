import { useCallback, useEffect, useState } from "react";
import { cancelRsvpEvent, fetchMyEvents } from "../api/events";
import type { MyEventOut } from "../api/schema";
import { EventCardModal } from "../components/events/EventCardModal";
import { EventSummaryRow } from "../components/shared/EventSummaryRow";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ListIcon } from "../components/ui/Icons";

/** Route `/my-events` — Attendee's upcoming & ongoing RSVP list (US-07). */
export function MyEventsPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [events, setEvents] = useState<MyEventOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

  const loadMyEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const items = await fetchMyEvents();
      setEvents(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMyEvents();
  }, [loadMyEvents]);

  async function handleRemoveCancelled(eventId: number) {
    try {
      await cancelRsvpEvent(eventId);
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove event");
    }
  }

  return (
    <div className="em-page em-page--list">
      <div className="em-page-header">
        <div>
          <h1>My events</h1>
          {!loading && (
            <p style={{ fontSize: "var(--text-meta-size)", color: "var(--text-secondary)" }}>
              {events.length} {events.length === 1 ? "event" : "events"}
            </p>
          )}
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: "var(--space-4)" }}>
          <AlertBanner tone="danger">{error}</AlertBanner>
        </div>
      )}

      {loading ? (
        <p style={{ color: "var(--text-secondary)" }}>Loading your events...</p>
      ) : events.length === 0 ? (
        <EmptyState
          icon={<ListIcon size={22} />}
          title="No events in your list"
          description="RSVP to events from the map or list to track them here."
          action={
            <Button variant="primary" size="md" onClick={() => onNavigate("/")}>
              Explore events
            </Button>
          }
        />
      ) : (
        <div className="em-stack-md">
          {events.map((ev) => (
            <EventSummaryRow
              key={ev.id}
              title={ev.title}
              sport={ev.sport}
              startAt={ev.start_at}
              timezone={ev.timezone}
              venueName={ev.venue_name}
              price={ev.price}
              isFree={ev.is_free}
              isOngoing={ev.is_ongoing}
              isCancelled={ev.is_cancelled}
              hasPaid={ev.has_paid}
              onClick={() => setSelectedEventId(ev.id)}
              actions={
                ev.is_cancelled ? (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => void handleRemoveCancelled(ev.id)}
                  >
                    Remove from my events
                  </Button>
                ) : undefined
              }
            />
          ))}
        </div>
      )}

      <EventCardModal
        eventId={selectedEventId}
        onClose={() => setSelectedEventId(null)}
        onNavigate={onNavigate}
        onMutated={() => void loadMyEvents()}
      />
    </div>
  );
}
