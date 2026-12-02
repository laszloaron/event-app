import { apiFetch } from "./client";
import type {
  AttendanceOut,
  CancelIn,
  CityOut,
  DraftOut,
  EventCreateIn,
  EventDetailOut,
  EventListOut,
  EventPatchIn,
  EventSearchQuery,
  MyEventOut,
  SportOut,
} from "./schema";

/** List all available sports for filter chips and the event creation form. */
export function fetchSports(): Promise<SportOut[]> {
  return apiFetch<SportOut[]>("/api/v1/sports");
}

/** Look up a known city centre by name (US-04). */
export function lookupCity(name: string): Promise<CityOut> {
  const params = new URLSearchParams({ name });
  return apiFetch<CityOut>(`/api/v1/cities/lookup?${params.toString()}`);
}

/** Search published non-ended events for Map and List views (US-01/02/03/23/24). */
export function searchEvents(query: EventSearchQuery): Promise<EventListOut> {
  const params = new URLSearchParams();
  params.set("lat", String(query.lat));
  params.set("lng", String(query.lng));
  params.set("radius_km", String(query.radius_km));
  if (query.date_from) params.set("date_from", query.date_from);
  if (query.date_to) params.set("date_to", query.date_to);
  if (query.sport) {
    for (const slug of query.sport) {
      params.append("sport", slug);
    }
  }
  if (query.price) params.set("price", query.price);
  if (query.max_price !== null && query.max_price !== undefined && query.max_price !== "") {
    params.set("max_price", String(query.max_price));
  }
  if (query.q && query.q.trim()) params.set("q", query.q.trim());

  return apiFetch<EventListOut>(`/api/v1/events?${params.toString()}`);
}

/** Fetch full event card details and viewer flags (US-05/11/14). */
export function fetchEventDetail(eventId: number): Promise<EventDetailOut> {
  return apiFetch<EventDetailOut>(`/api/v1/events/${eventId}`);
}

/** Create a new event as draft or published (US-09/25). */
export function createEvent(payload: EventCreateIn): Promise<EventDetailOut> {
  return apiFetch<EventDetailOut>("/api/v1/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/** Update an existing draft or published event (US-16/17/25). */
export function updateEvent(eventId: number, payload: EventPatchIn): Promise<EventDetailOut> {
  return apiFetch<EventDetailOut>(`/api/v1/events/${eventId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

/** Publish a saved draft in place (US-25 -> US-09). */
export function publishEvent(eventId: number): Promise<EventDetailOut> {
  return apiFetch<EventDetailOut>(`/api/v1/events/${eventId}/publish`, { method: "POST" });
}

/** Delete an unpublished draft (US-25). */
export function deleteDraft(eventId: number): Promise<void> {
  return apiFetch<void>(`/api/v1/events/${eventId}`, { method: "DELETE" });
}

/** Cancel a published event with optional (organizer) or required (admin) reason (US-10/18). */
export function cancelEvent(eventId: number, payload: CancelIn): Promise<EventDetailOut> {
  return apiFetch<EventDetailOut>(`/api/v1/events/${eventId}/cancel`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/** RSVP "I'm going" to an event (US-06). */
export function rsvpEvent(eventId: number): Promise<AttendanceOut> {
  return apiFetch<AttendanceOut>(`/api/v1/events/${eventId}/rsvp`, { method: "POST" });
}

/** Cancel RSVP or remove cancelled event from My events (US-06/07). */
export function cancelRsvpEvent(eventId: number): Promise<AttendanceOut> {
  return apiFetch<AttendanceOut>(`/api/v1/events/${eventId}/rsvp`, { method: "DELETE" });
}

/** Mark paid event as paid; backend also creates RSVP if needed (US-08). */
export function markPaid(eventId: number): Promise<AttendanceOut> {
  return apiFetch<AttendanceOut>(`/api/v1/events/${eventId}/paid`, { method: "PUT" });
}

/** Unmark paid status while keeping RSVP (US-08). */
export function unmarkPaid(eventId: number): Promise<AttendanceOut> {
  return apiFetch<AttendanceOut>(`/api/v1/events/${eventId}/paid`, { method: "DELETE" });
}

/** List current user's RSVP'd events (US-07). */
export function fetchMyEvents(): Promise<MyEventOut[]> {
  return apiFetch<MyEventOut[]>("/api/v1/me/events");
}

/** List current organizer's drafts (US-25). */
export function fetchMyDrafts(): Promise<DraftOut[]> {
  return apiFetch<DraftOut[]>("/api/v1/me/drafts");
}
