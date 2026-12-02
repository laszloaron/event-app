import { useEffect, useState } from "react";
import { fetchEventDetail } from "../api/events";
import type { EventDetailOut } from "../api/schema";
import { EventForm } from "../components/events/EventForm";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";

/** Route `/events/:id/edit` — Edit Draft or Published Event Form (US-16, US-17, US-25). */
export function EventEditPage({
  eventId,
  onNavigate,
}: {
  eventId: number;
  onNavigate: (path: string) => void;
}) {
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
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load event");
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
      <div className="em-page em-page--form">
        <p style={{ color: "var(--text-secondary)" }}>Loading event editor...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="em-page em-page--form em-stack-md">
        <AlertBanner tone="danger">{error || "Event not found"}</AlertBanner>
        <div>
          <Button variant="outline" size="md" onClick={() => onNavigate("/")}>
            Back to map
          </Button>
        </div>
      </div>
    );
  }

  return (
    <EventForm
      mode={event.status === "draft" ? "edit-draft" : "edit-published"}
      initialEvent={event}
      onNavigate={onNavigate}
    />
  );
}
