import { useCallback, useEffect, useState } from "react";
import {
  approveOrganizerRequest,
  fetchOrganizerRequests,
  rejectOrganizerRequest,
} from "../api/moderation";
import type { OrganizerRequestAdminOut, Status } from "../api/schema";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ShieldCheckIcon } from "../components/ui/Icons";
import { SegmentedControl } from "../components/ui/SegmentedControl";
import { formatEventTime } from "../utils/dates";
import "./pages.css";

/** Route `/admin/requests` — Admin organizer requests queue (US-21). */
export function AdminRequestsPage() {
  const [statusFilter, setStatusFilter] = useState<Status>("pending");
  const [items, setItems] = useState<OrganizerRequestAdminOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const loadRequests = useCallback(async (status: Status) => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchOrganizerRequests(status);
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests(statusFilter);
  }, [loadRequests, statusFilter]);

  async function handleDecision(id: number, decision: "approve" | "reject") {
    setBusyId(id);
    setError("");
    try {
      if (decision === "approve") {
        await approveOrganizerRequest(id);
      } else {
        await rejectOrganizerRequest(id);
      }
      await loadRequests(statusFilter);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process request");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="em-page em-page--list">
      <div className="em-page-header">
        <h1>Organizer requests</h1>
        <div style={{ width: 280 }}>
          <SegmentedControl
            ariaLabel="Filter organizer requests"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
            ]}
          />
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: "var(--space-4)" }}>
          <AlertBanner tone="danger">{error}</AlertBanner>
        </div>
      )}

      {loading ? (
        <p style={{ color: "var(--text-secondary)" }}>Loading requests...</p>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ShieldCheckIcon size={22} />}
          title={`No ${statusFilter} requests`}
          description="Requests waiting for moderation review will appear here."
        />
      ) : (
        <div className="em-stack-md">
          {items.map((req) => (
            <article key={req.id} className="em-admin-card">
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                  <h3>@{req.user.username}</h3>
                  <Badge variant={req.status}>{req.status}</Badge>
                </div>
                <span style={{ fontSize: "var(--text-meta-size)", color: "var(--text-secondary)" }}>
                  {req.user.email}
                </span>
                <span style={{ fontSize: "var(--text-caption-size)", color: "var(--text-muted)" }}>
                  Joined {formatEventTime(req.user.date_joined, "Europe/Budapest")} · Requested{" "}
                  {formatEventTime(req.created_at, "Europe/Budapest")}
                </span>
              </div>

              {req.status === "pending" && (
                <div style={{ display: "flex", gap: "var(--space-2)" }}>
                  <Button
                    variant="success"
                    size="md"
                    disabled={busyId === req.id}
                    onClick={() => void handleDecision(req.id, "approve")}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="danger"
                    size="md"
                    disabled={busyId === req.id}
                    onClick={() => void handleDecision(req.id, "reject")}
                  >
                    Reject
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
