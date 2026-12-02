import { useEffect, useState } from "react";
import { fetchAuditLog } from "../api/moderation";
import type { AuditLogOut } from "../api/schema";
import { EventCardModal } from "../components/events/EventCardModal";
import { DiffChangeList, type DiffItem } from "../components/shared/DiffChangeList";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Badge, type BadgeVariant } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { formatEventTime } from "../utils/dates";
import "./pages.css";

const ACTION_LABELS: Record<string, { label: string; variant: BadgeVariant }> = {
  event_edit: { label: "Event Edited", variant: "info" },
  event_cancel: { label: "Event Cancelled", variant: "cancelled" },
  organizer_approve: { label: "Organizer Approved", variant: "approved" },
  organizer_reject: { label: "Organizer Rejected", variant: "rejected" },
};

/** Route `/admin/audit-log` — Admin moderation audit trail (US-17, US-18, US-21). */
export function AdminAuditLogPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [entries, setEntries] = useState<AuditLogOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchAuditLog()
      .then((data) => {
        if (!cancelled) setEntries(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load audit log");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="em-page em-page--audit">
      <div className="em-page-header">
        <h1>Moderation audit log</h1>
      </div>

      {error && (
        <div style={{ marginBottom: "var(--space-4)" }}>
          <AlertBanner tone="danger">{error}</AlertBanner>
        </div>
      )}

      {loading ? (
        <p style={{ color: "var(--text-secondary)" }}>Loading audit log...</p>
      ) : (
        <div className="em-stack-md">
          {entries.map((entry) => {
            const meta = ACTION_LABELS[entry.action] ?? { label: entry.action, variant: "info" as const };
            const changes = entry.changes.map((c) => ({
              field: String(c.field ?? ""),
              old: String(c.old ?? ""),
              new: String(c.new ?? ""),
            })) satisfies DiffItem[];

            return (
              <article key={entry.id} className="em-audit-card">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--space-2)",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    <Badge variant={meta.variant}>{meta.label}</Badge>
                    <span style={{ fontSize: "var(--text-meta-size)", fontWeight: 600 }}>
                      by @{entry.actor_username}
                    </span>
                  </div>
                  <span style={{ fontSize: "var(--text-caption-size)", color: "var(--text-muted)" }}>
                    {formatEventTime(entry.created_at, "Europe/Budapest")}
                  </span>
                </div>

                <div style={{ fontSize: "var(--text-meta-size)", color: "var(--text-secondary)" }}>
                  Target: {entry.target_type} #{entry.target_id}{" "}
                  {entry.target_type === "event" && (
                    <Button variant="ghost" size="sm" onClick={() => setSelectedEventId(entry.target_id)}>
                      View event
                    </Button>
                  )}
                </div>

                {entry.reason && <div className="em-reason-box">Reason: {entry.reason}</div>}
                {changes.length > 0 && <DiffChangeList changes={changes} />}
              </article>
            );
          })}
        </div>
      )}

      <EventCardModal
        eventId={selectedEventId}
        onClose={() => setSelectedEventId(null)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
