import { expect, type APIRequestContext } from "@playwright/test";
import { fromNow, HOUR } from "./dates";

export interface Area { lat: number; lng: number }
export interface EventInput {
  title?: string | null; sport?: string | null; start_at?: Date | string | null; end_at?: Date | string | null;
  venue_name?: string; venue_address?: string; lat?: number | null; lng?: number | null; timezone?: string;
  price_amount?: number | null; price_currency?: string; description?: string; sport_explainer?: string;
  ticket_url?: string; registration_url?: string; capacity?: number | null; social_links?: { label: string; url: string }[];
}
export interface EventDetail {
  id: number; title: string; status: string; attendee_count: number; capacity: number | null; start_at: string; end_at: string;
  description: string; venue_name: string; viewer: { is_going: boolean; has_paid: boolean };
}
export interface Reply<T = any> { status: number; body: T }

let serial = 0;
/** A name no other test uses. */
export const unique = (prefix: string): string =>
  `${prefix}${process.pid.toString(36)}${(++serial).toString(36)}${Date.now().toString(36).slice(-4)}`;

/** Small client for the documented API; shares cookies with the browser context it belongs to. */
export class Api {
  constructor(private readonly request: APIRequestContext) {}

  /** Send a request and return status and body, whatever the status is. */
  async send<T = any>(method: string, path: string, data?: unknown): Promise<Reply<T>> {
    const headers: Record<string, string> = {};
    if (method !== "GET") {
      await this.request.get("/api/v1/auth/csrf");
      const { cookies } = await this.request.storageState();
      headers["X-CSRFToken"] = cookies.find((c) => c.name === "csrftoken")?.value ?? "";
    }
    const response = await this.request.fetch(`/api/v1${path}`, { method, headers, data });
    const text = await response.text();
    let body: any = text;
    try { body = JSON.parse(text); } catch { /* empty or non-JSON answer */ }
    return { status: response.status(), body };
  }
  /** Send a request that must succeed. */
  async ok<T = any>(method: string, path: string, data?: unknown): Promise<T> {
    const reply = await this.send<T>(method, path, data);
    expect(reply.status, `${method} ${path}: ${JSON.stringify(reply.body)}`).toBeLessThan(300);
    return reply.body;
  }
  /** Send a request that must be refused (4xx). */
  async refused(method: string, path: string, data?: unknown): Promise<Reply> {
    const reply = await this.send(method, path, data);
    expect(reply.status, `${method} ${path} should be refused`).toBeGreaterThanOrEqual(400);
    expect(reply.status, `${method} ${path} should not crash`).toBeLessThan(500);
    return reply;
  }

  register = (username: string, password: string) =>
    this.ok("POST", "/auth/register", { username, email: `${username}@example.com`, password });
  login = (username: string, password: string) => this.ok("POST", "/auth/login", { username, password });

  /** Create an event; by default free, published, starting in 10 minutes and 2 hours long. */
  create(input: EventInput, action: "draft" | "publish" = "publish"): Promise<EventDetail> {
    return this.ok("POST", "/events", { ...input, action });
  }
  event = (id: number) => this.ok<EventDetail>("GET", `/events/${id}`);
  rsvp = (id: number) => this.ok("POST", `/events/${id}/rsvp`);
  patch = (id: number, data: EventInput) => this.ok("PATCH", `/events/${id}`, data);
  cancel = (id: number, reason = "") => this.ok("POST", `/events/${id}/cancel`, { reason });
  inbox = async () => (await this.ok<{ items: any[] }>("GET", "/inbox")).items;
}

/** A valid, minimal, free event in an area. */
export function eventIn(area: Area, over: EventInput = {}): EventInput {
  const start = over.start_at ? new Date(over.start_at) : fromNow(10 * 60_000);
  return {
    title: unique("Event "), sport: "football", start_at: start, end_at: new Date(start.getTime() + 2 * HOUR),
    venue_name: "Test Hall", venue_address: "1 Test Street", lat: area.lat, lng: area.lng, timezone: "Europe/Budapest", ...over,
  };
}
