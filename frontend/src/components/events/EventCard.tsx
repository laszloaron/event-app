import { useEffect, useState } from "react";
import { ApiError } from "../../api/client";
import {
  cancelEvent,
  cancelRsvpEvent,
  deleteDraft,
  markPaid,
  publishEvent,
  rsvpEvent,
  unmarkPaid,
} from "../../api/events";
import type { EventDetailOut } from "../../api/schema";
import { useAuth } from "../../context/AuthContext";
import { formatEventTime } from "../../utils/dates";
import { SocialLinksList } from "../shared/SocialLinksList";
import { AlertBanner } from "../ui/AlertBanner";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { FormField } from "../ui/FormField";
import { CalendarIcon, CloseIcon, ExternalLinkIcon, MapPinIcon, UsersIcon } from "../ui/Icons";
import { Checkbox, TextArea } from "../ui/Inputs";
import { Modal } from "../ui/Modal";
import "./events.css";

export interface EventCardProps {
  event: EventDetailOut;
  standalone?: boolean;
  isPreview?: boolean;
  onClose?: () => void;
  onNavigate?: (path: string) => void;
  onEventUpdated?: (next: EventDetailOut) => void;
  onMutated?: () => void;
}

/** Consistent Event Card for Map/List/Inbox modals, Preview, and /events/:id (US-05/06/08/10/11/14/15/16/17/18/19). */
export function EventCard({
  event,
  standalone = false,
  isPreview = false,
  onClose,
  onNavigate,
  onEventUpdated,
  onMutated,
}: EventCardProps) {
  const { user } = useAuth();
  const [card, setCard] = useState<EventDetailOut>(event);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  const [confirmCancelAttendance, setConfirmCancelAttendance] = useState(false);
  const [confirmCancelEvent, setConfirmCancelEvent] = useState(false);
  const [confirmDeleteDraft, setConfirmDeleteDraft] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelReasonError, setCancelReasonError] = useState("");

  useEffect(() => {
    setCard(event);
    setActionError("");
  }, [event]);

  const isAdmin = user?.role === "admin";
  const isAtCapacity = card.capacity !== null && card.attendee_count >= card.capacity;

  function applyUpdated(next: EventDetailOut) {
    setCard(next);
    onEventUpdated?.(next);
    onMutated?.();
  }

  async function handleRsvp() {
    if (!user) {
      onClose?.();
      onNavigate?.("/login");
      return;
    }
    setBusy(true);
    setActionError("");
    try {
      const att = await rsvpEvent(card.id);
      const next: EventDetailOut = {
        ...card,
        attendee_count: att.attendee_count,
        viewer: { ...card.viewer, is_going: att.is_going, has_paid: att.has_paid },
      };
      applyUpdated(next);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onClose?.();
        onNavigate?.("/login");
        return;
      }
      setActionError(err instanceof Error ? err.message : "Could not RSVP");
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmCancelAttendance() {
    setBusy(true);
    setActionError("");
    try {
      const att = await cancelRsvpEvent(card.id);
      const next: EventDetailOut = {
        ...card,
        attendee_count: att.attendee_count,
        viewer: { ...card.viewer, is_going: att.is_going, has_paid: att.has_paid },
      };
      setConfirmCancelAttendance(false);
      applyUpdated(next);
    } catch (err) {
      setConfirmCancelAttendance(false);
      setActionError(err instanceof Error ? err.message : "Could not cancel attendance");
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePaid(checked: boolean) {
    if (!user) {
      onClose?.();
      onNavigate?.("/login");
      return;
    }
    setBusy(true);
    setActionError("");
    try {
      const att = checked ? await markPaid(card.id) : await unmarkPaid(card.id);
      const next: EventDetailOut = {
        ...card,
        attendee_count: att.attendee_count,
        viewer: { ...card.viewer, is_going: att.is_going, has_paid: att.has_paid },
      };
      applyUpdated(next);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not update paid status");
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmCancelEvent() {
    if (isAdmin && !cancelReason.trim()) {
      setCancelReasonError("A reason is required when cancelling as an admin");
      return;
    }
    setBusy(true);
    setCancelReasonError("");
    try {
      const updated = await cancelEvent(card.id, { reason: cancelReason.trim() });
      setConfirmCancelEvent(false);
      setCancelReason("");
      applyUpdated(updated);
    } catch (err) {
      if (err instanceof ApiError && err.field === "reason") {
        setCancelReasonError(err.detail);
      } else {
        setCancelReasonError(err instanceof Error ? err.message : "Could not cancel event");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handlePublishDraft() {
    setBusy(true);
    setActionError("");
    try {
      const updated = await publishEvent(card.id);
      applyUpdated(updated);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not publish draft");
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmDeleteDraft() {
    setBusy(true);
    try {
      await deleteDraft(card.id);
      setConfirmDeleteDraft(false);
      onMutated?.();
      onClose?.();
      if (standalone) onNavigate?.("/drafts");
    } catch (err) {
      setConfirmDeleteDraft(false);
      setActionError(err instanceof Error ? err.message : "Could not delete draft");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <article className={`em-event-card ${standalone ? "em-event-card--standalone" : ""}`}>
        <div className="em-ec-header">
          {!standalone && onClose && (
            <Button
              variant="ghost"
              size="icon"
              className="em-ec-close"
              aria-label="Close event card"
              onClick={onClose}
            >
              <CloseIcon />
            </Button>
          )}

          <div className="em-ec-badges">
            {card.is_cancelled && <Badge variant="cancelled">Cancelled</Badge>}
            {isPreview && <Badge variant="info">Draft preview</Badge>}
            {card.status === "draft" && !isPreview && <Badge variant="draft">Draft</Badge>}
            {card.is_ongoing && (
              <Badge variant="ongoing" pulseDot>
                Ongoing
              </Badge>
            )}
            {card.viewer.has_paid && <Badge variant="paid-user">Paid</Badge>}
            {card.sport && <Badge variant="sport">{card.sport.name}</Badge>}
            <Badge variant={card.is_free || !card.price ? "free" : "paid-price"}>
              {card.is_free || !card.price ? "Free" : `${card.price.amount} ${card.price.currency}`}
            </Badge>
          </div>

          <h1 className="em-ec-title">{card.title || "Untitled event"}</h1>
          <p className="em-ec-organizer">Organized by @{card.organizer.username}</p>
        </div>

        <div className="em-ec-body">
          {card.is_cancelled && (
            <AlertBanner tone="danger">
              <strong>This event has been cancelled.</strong>
            </AlertBanner>
          )}

          {isPreview && (
            <AlertBanner tone="info">
              Preview mode — this event is not visible to visitors yet.
            </AlertBanner>
          )}

          {actionError && <AlertBanner tone="danger">{actionError}</AlertBanner>}

          <div className="em-ec-info-box">
            <div className="em-ec-info-row">
              <CalendarIcon size={18} style={{ color: "var(--color-primary)", flexShrink: 0, marginTop: 2 }} />
              <div>
                <div className="tabular-nums" style={{ fontWeight: 600 }}>
                  {formatEventTime(card.start_at, card.timezone)} –{" "}
                  {formatEventTime(card.end_at, card.timezone)}
                </div>
                <div style={{ fontSize: "var(--text-caption-size)", color: "var(--text-secondary)" }}>
                  Venue time ({card.timezone})
                </div>
              </div>
            </div>

            <div className="em-ec-info-row">
              <MapPinIcon size={18} style={{ color: "var(--color-primary)", flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 600 }}>{card.venue_name || "Venue TBD"}</div>
                {card.venue_address && (
                  <div style={{ fontSize: "var(--text-meta-size)", color: "var(--text-secondary)" }}>
                    {card.venue_address}
                  </div>
                )}
              </div>
            </div>

            <div className="em-ec-info-row">
              <UsersIcon size={18} style={{ color: "var(--color-primary)", flexShrink: 0, marginTop: 2 }} />
              <div className="tabular-nums" style={{ fontWeight: 600 }}>
                {card.capacity !== null
                  ? `${card.attendee_count} / ${card.capacity} spots filled`
                  : `${card.attendee_count} going`}
              </div>
            </div>
          </div>

          {card.description && (
            <section className="em-ec-section">
              <h2 className="em-ec-section-title">About this event</h2>
              <p>{card.description}</p>
            </section>
          )}

          <section className="em-ec-section">
            <h2 className="em-ec-section-title">About the sport</h2>
            {card.sport_explainer ? (
              <p>{card.sport_explainer}</p>
            ) : (
              <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>No description yet</p>
            )}
          </section>

          {card.social_links.length > 0 && (
            <section className="em-ec-section">
              <h2 className="em-ec-section-title">Organizer links</h2>
              <SocialLinksList links={card.social_links} />
            </section>
          )}
        </div>

        <footer className="em-ec-footer">
          {isPreview ? (
            <div className="em-ec-actions">
              <Button variant="primary" size="md" style={{ flex: 1 }} onClick={onClose}>
                ← Back to editing
              </Button>
            </div>
          ) : (
            <>
              {/* US-08 / US-19: "I have paid" checkbox for logged-in non-admin on paid non-cancelled events */}
              {user && !isAdmin && !card.is_cancelled && !card.is_free && card.status === "published" && (
                <Checkbox
                  checked={card.viewer.has_paid}
                  onChange={(checked) => void handleTogglePaid(checked)}
                  label="I have paid"
                  hint="Private reminder — only visible to you"
                />
              )}

              {!card.is_cancelled && card.status === "published" && (
                <div className="em-ec-actions">
                  {/* US-06 / US-19: RSVP button hidden for admin; visitors redirect to login */}
                  {!isAdmin &&
                    (card.viewer.is_going ? (
                      <Button
                        variant="danger"
                        size="md"
                        style={{ flex: 1, minWidth: 150 }}
                        disabled={busy}
                        onClick={() => setConfirmCancelAttendance(true)}
                      >
                        Cancel my attendance
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="md"
                        style={{ flex: 1, minWidth: 150 }}
                        disabled={busy || isAtCapacity}
                        onClick={() => void handleRsvp()}
                      >
                        {isAtCapacity ? "Event is full" : "I'm going"}
                      </Button>
                    ))}

                  {card.ticket_url && (
                    <a
                      href={card.ticket_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="em-btn em-btn--outline em-btn--md"
                    >
                      <span>Get tickets</span>
                      <ExternalLinkIcon size={15} />
                    </a>
                  )}

                  {card.registration_url && (
                    <a
                      href={card.registration_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="em-btn em-btn--outline em-btn--md"
                    >
                      <span>Register</span>
                      <ExternalLinkIcon size={15} />
                    </a>
                  )}
                </div>
              )}

              {(card.viewer.can_edit ||
                card.viewer.can_cancel ||
                card.viewer.can_publish ||
                card.viewer.can_delete) && (
                <div className="em-ec-admin-row">
                  {card.viewer.can_edit && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      onClick={() => {
                        onClose?.();
                        onNavigate?.(`/events/${card.id}/edit`);
                      }}
                    >
                      Edit
                    </Button>
                  )}
                  {card.viewer.can_publish && (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busy}
                      onClick={() => void handlePublishDraft()}
                    >
                      Publish
                    </Button>
                  )}
                  {card.viewer.can_cancel && (
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={busy}
                      onClick={() => {
                        setCancelReason("");
                        setCancelReasonError("");
                        setConfirmCancelEvent(true);
                      }}
                    >
                      Cancel event
                    </Button>
                  )}
                  {card.viewer.can_delete && (
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={busy}
                      onClick={() => setConfirmDeleteDraft(true)}
                    >
                      Delete draft
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
        </footer>
      </article>

      {/* US-06: Withdraw attendance confirmation */}
      <Modal
        open={confirmCancelAttendance}
        title="Are you sure?"
        onClose={() => setConfirmCancelAttendance(false)}
        actions={
          <>
            <Button variant="outline" size="md" onClick={() => setConfirmCancelAttendance(false)}>
              Keep spot
            </Button>
            <Button
              variant="danger"
              size="md"
              disabled={busy}
              onClick={() => void handleConfirmCancelAttendance()}
            >
              Cancel my attendance
            </Button>
          </>
        }
      >
        <p style={{ color: "var(--text-secondary)" }}>
          You will be removed from the attendee list for <strong>{card.title}</strong>.
        </p>
      </Modal>

      {/* US-10 / US-18: Cancel event modal */}
      <Modal
        open={confirmCancelEvent}
        title="Cancel this event?"
        onClose={() => setConfirmCancelEvent(false)}
        actions={
          <>
            <Button variant="outline" size="md" onClick={() => setConfirmCancelEvent(false)}>
              Keep event
            </Button>
            <Button
              variant="danger"
              size="md"
              disabled={busy}
              onClick={() => void handleConfirmCancelEvent()}
            >
              Confirm cancellation
            </Button>
          </>
        }
      >
        <div className="em-stack-md">
          <p style={{ color: "var(--text-secondary)" }}>
            The event will be labelled Cancelled, removed from search, and attendees will receive an inbox
            message.
          </p>
          <FormField
            label="Cancellation reason"
            required={isAdmin}
            optional={!isAdmin}
            error={cancelReasonError || undefined}
          >
            <TextArea
              placeholder={isAdmin ? "Required: explain why this event is cancelled..." : "Optional message to attendees..."}
              hasError={Boolean(cancelReasonError)}
              value={cancelReason}
              onChange={(e) => {
                setCancelReason(e.target.value);
                if (cancelReasonError) setCancelReasonError("");
              }}
            />
          </FormField>
        </div>
      </Modal>

      {/* US-25: Delete draft confirmation */}
      <Modal
        open={confirmDeleteDraft}
        title="Are you sure?"
        onClose={() => setConfirmDeleteDraft(false)}
        actions={
          <>
            <Button variant="outline" size="md" onClick={() => setConfirmDeleteDraft(false)}>
              Keep draft
            </Button>
            <Button
              variant="danger"
              size="md"
              disabled={busy}
              onClick={() => void handleConfirmDeleteDraft()}
            >
              Delete draft
            </Button>
          </>
        }
      >
        <p style={{ color: "var(--text-secondary)" }}>
          This will permanently delete <strong>{card.title || "Untitled draft"}</strong>.
        </p>
      </Modal>
    </>
  );
}
