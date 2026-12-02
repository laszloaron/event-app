import { EventForm } from "../components/events/EventForm";

/** Route `/events/new` — Create Event Form (US-09). */
export function EventCreatePage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return <EventForm mode="create" onNavigate={onNavigate} />;
}
