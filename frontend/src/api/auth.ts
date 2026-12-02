import { apiFetch } from "./client";
import type { LoginIn, MeOut, OkOut, OrganizerRequestOut, RegisterIn, UserOut } from "./schema";

/** Fetch the current user profile, role, unread count, and organizer request status. */
export function fetchMe(): Promise<MeOut> {
  return apiFetch<MeOut>("/api/v1/me");
}

/** Log in with username and password (starts session cookie). */
export function login(payload: LoginIn): Promise<UserOut> {
  return apiFetch<UserOut>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/** Register a new attendee account and start its session. */
export function register(payload: RegisterIn): Promise<UserOut> {
  return apiFetch<UserOut>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/** End the active user session. */
export function logout(): Promise<OkOut> {
  return apiFetch<OkOut>("/api/v1/auth/logout", { method: "POST" });
}

/** Submit a request to become an organizer (US-20). */
export function requestOrganizer(): Promise<OrganizerRequestOut> {
  return apiFetch<OrganizerRequestOut>("/api/v1/me/organizer-request", { method: "POST" });
}
