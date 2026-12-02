import { useCallback, useEffect, useState } from "react";
import { fetchNotifications, markNotificationRead } from "../api/inbox";
import type { NotificationOut } from "../api/schema";
import { EventCardModal } from "../components/events/EventCardModal";
import { DiffChangeList, type DiffItem } from "../components/shared/DiffChangeList";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { AlertTriangleIcon, CheckIcon, InboxIcon, InfoIcon } from "../components/ui/Icons";
import { useAuth } from "../context/AuthContext";
import { formatEventTime } from "../utils/dates";
import "./pages.css";

/** Route `/inbox` — In-app notification feed with read marking & event links (US-22). */
export function InboxPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { refreshUnreadCount } = useAuth();
  const [items, setItems] = useState<NotificationOut[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

  const loadPage = useCallback(async (pageNum: number, append: boolean) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError("");
    try {
      const data = await fetchNotifications(pageNum);
      setTotalCount(data.count);
      setItems((prev) => (append ? [...prev, ...data.items] : data.items));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load inbox");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void loadPage(1, false);
  }, [loadPage]);

  async function handleOpenMessage(item: NotificationOut) {
    if (!item.is_read) {
      try {
        const updated = await markNotificationRead(item.id);
        setItems((prev) => prev.map((n) => (n.id === item.id ? updated : n)));
        await refreshUnreadCount();
      } catch {
        // Keep UI responsive even if mark-read fails silently
      }
    }
  }

  const unreadInLoaded = items.filter((n) => !n.is_read).length;

  return (
    <div className="em-page em-page--list">
      <div className="em-page-header">
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
          <h1>Inbox</h1>
          {unreadInLoaded > 0 && <Badge variant="info">{unreadInLoaded} unread</Badge>}
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: "var(--space-4)" }}>
          <AlertBanner tone="danger">{error}</AlertBanner>
        </div>
      )}

      {loading ? (
        <p style={{ color: "var(--text-secondary)" }}>Loading messages...</p>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<InboxIcon size={22} />}
          title="Inbox is empty"
          description="Notifications about your events and account will appear here."
        />
      ) : (
        <div className="em-stack-md">
          {items.map((item) => {
            const changes = Array.isArray(item.payload.changes)
              ? (item.payload.changes as DiffItem[])
              : [];
            const reason = typeof item.payload.reason === "string" ? item.payload.reason : "";

            const isCancelled = item.kind === "event_cancelled" || item.kind === "admin_cancelled";
            const isChanged = item.kind === "event_changed" || item.kind === "admin_edited";
            const isApproved = item.kind === "organizer_approved";

            const titleText = isCancelled
              ? `${item.kind === "admin_cancelled" ? "Event cancelled by admin" : "Event cancelled"}: ${
                  item.event_title ?? "Event"
                }`
              : isChanged
                ? `${item.kind === "admin_edited" ? "Event updated by admin" : "Event updated"}: ${
                    item.event_title ?? "Event"
                  }`
                : isApproved
                  ? "Your organizer request was approved"
                  : "Your organizer request was rejected";

            return (
              <article
                key={item.id}
                className={`em-inbox-card ${!item.is_read ? "em-inbox-card--unread" : ""}`}
                onClick={() => void handleOpenMessage(item)}
              >
                <div className="em-inbox-top">
                  <div className="em-inbox-title-row">
                    {isCancelled && (
                      <AlertTriangleIcon size={18} style={{ color: "var(--color-danger)", flexShrink: 0 }} />
                    )}
                    {isChanged && (
                      <InfoIcon size={18} style={{ color: "var(--color-warning)", flexShrink: 0 }} />
                    )}
                    {isApproved && (
                      <CheckIcon size={18} style={{ color: "var(--color-success)", flexShrink: 0 }} />
                    )}
                    {item.kind === "organizer_rejected" && (
                      <InfoIcon size={18} style={{ color: "var(--color-danger)", flexShrink: 0 }} />
                    )}
                    <span style={{ fontWeight: item.is_read ? 500 : 700, fontSize: 15 }}>{titleText}</span>
                  </div>
                  {!item.is_read && <span className="em-unread-dot" aria-label="Unread message" />}
                </div>

                {reason && <div className="em-reason-box">Reason: {reason}</div>}
                {changes.length > 0 && <DiffChangeList changes={changes} />}

                {isApproved && (
                  <AlertBanner tone="success">
                    You can now create and publish events from your menu.
                  </AlertBanner>
                )}

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--space-2)",
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ fontSize: "var(--text-caption-size)", color: "var(--text-muted)" }}>
                    {formatEventTime(item.created_at, "Europe/Budapest")}
                  </span>

                  {item.event_id && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleOpenMessage(item);
                        setSelectedEventId(item.event_id);
                      }}
                    >
                      View event
                    </Button>
                  )}
                </div>
              </article>
            );
          })}

          {items.length < totalCount && (
            <div style={{ display: "flex", justifyContent: "center", paddingTop: "var(--space-2)" }}>
              <Button
                variant="outline"
                size="md"
                disabled={loadingMore}
                onClick={() => {
                  const nextPage = page + 1;
                  setPage(nextPage);
                  void loadPage(nextPage, true);
                }}
              >
                {loadingMore ? "Loading..." : "Load more"}
              </Button>
            </div>
          )}
        </div>
      )}

      <EventCardModal
        eventId={selectedEventId}
        onClose={() => setSelectedEventId(null)}
        onNavigate={onNavigate}
        onMutated={() => void loadPage(1, false)}
      />
    </div>
  );
}
