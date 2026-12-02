import { apiFetch } from "./client";
import type { NotificationOut, PagedNotificationOut, UnreadCountOut } from "./schema";

/** Fetch paginated inbox notifications, newest first (US-22). */
export function fetchNotifications(page = 1): Promise<PagedNotificationOut> {
  const params = new URLSearchParams({ page: String(page) });
  return apiFetch<PagedNotificationOut>(`/api/v1/inbox?${params.toString()}`);
}

/** Fetch unread notification counter for nav badge (US-22). */
export function fetchUnreadCount(): Promise<UnreadCountOut> {
  return apiFetch<UnreadCountOut>("/api/v1/inbox/unread-count");
}

/** Mark a single notification as read (US-22). */
export function markNotificationRead(notificationId: number): Promise<NotificationOut> {
  return apiFetch<NotificationOut>(`/api/v1/inbox/${notificationId}/read`, { method: "POST" });
}
