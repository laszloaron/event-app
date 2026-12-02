import { useEffect, useState } from "react";
import { fetchEventDetail } from "../../api/events";
import type { EventDetailOut } from "../../api/schema";
import { AlertBanner } from "../ui/AlertBanner";
import { Button } from "../ui/Button";
import { CloseIcon } from "../ui/Icons";
import { EventCard } from "./EventCard";
import "./events.css";

export interface EventCardModalProps {
  eventId?: number | null;
  previewEvent?: EventDetailOut | null;
  onClose: () => void;
  onNavigate?: (path: string) => void;
  onMutated?: () => void;
}

/** Modal / bottom-sheet container fetching `/api/v1/events/{id}` while keeping map state intact (US-11). */
export function EventCardModal({
  eventId,
  previewEvent,
  onClose,
  onNavigate,
  onMutated,
}: EventCardModalProps) {
  const [loadedEvent, setLoadedEvent] = useState<EventDetailOut | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (previewEvent) {
      setLoadedEvent(previewEvent);
      setLoading(false);
      setError("");
      return;
    }
    if (!eventId) {
      setLoadedEvent(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError("");
    void fetchEventDetail(eventId)
      .then((data) => {
        if (!cancelled) setLoadedEvent(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load event");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [eventId, previewEvent]);

  if (!eventId && !previewEvent) return null;

  return (
    <div className="em-card-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div style={{ width: "100%", maxWidth: "var(--container-card)" }} onClick={(e) => e.stopPropagation()}>
        {loading && (
          <div className="em-event-card" style={{ padding: "var(--space-6)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "var(--text-secondary)" }}>Loading event...</span>
              <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}>
                <CloseIcon />
              </Button>
            </div>
          </div>
        )}
        {!loading && error && (
          <div className="em-event-card" style={{ padding: "var(--space-6)", gap: "var(--space-3)" }}>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}>
                <CloseIcon />
              </Button>
            </div>
            <AlertBanner tone="danger">{error}</AlertBanner>
          </div>
        )}
        {!loading && !error && loadedEvent && (
          <EventCard
            event={loadedEvent}
            isPreview={Boolean(previewEvent)}
            onClose={onClose}
            onNavigate={onNavigate}
            onEventUpdated={setLoadedEvent}
            onMutated={onMutated}
          />
        )}
      </div>
    </div>
  );
}
