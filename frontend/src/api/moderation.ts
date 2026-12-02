import { apiFetch } from "./client";
import type { AuditLogOut, OrganizerRequestAdminOut, Status } from "./schema";

/** List organizer requests filtered by status for admin review (US-21). */
export function fetchOrganizerRequests(status: Status = "pending"): Promise<OrganizerRequestAdminOut[]> {
  const params = new URLSearchParams({ status });
  return apiFetch<OrganizerRequestAdminOut[]>(`/api/v1/admin/organizer-requests?${params.toString()}`);
}

/** Approve an organizer request (US-21). */
export function approveOrganizerRequest(requestId: number): Promise<OrganizerRequestAdminOut> {
  return apiFetch<OrganizerRequestAdminOut>(`/api/v1/admin/organizer-requests/${requestId}/approve`, {
    method: "POST",
  });
}

/** Reject an organizer request (US-21). */
export function rejectOrganizerRequest(requestId: number): Promise<OrganizerRequestAdminOut> {
  return apiFetch<OrganizerRequestAdminOut>(`/api/v1/admin/organizer-requests/${requestId}/reject`, {
    method: "POST",
  });
}

/** Fetch admin moderation audit log, newest first (US-17/18/21). */
export function fetchAuditLog(): Promise<AuditLogOut[]> {
  return apiFetch<AuditLogOut[]>("/api/v1/admin/audit-log");
}
