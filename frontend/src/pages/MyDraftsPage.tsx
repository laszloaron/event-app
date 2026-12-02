import { useCallback, useEffect, useState } from "react";
import { deleteDraft, fetchMyDrafts } from "../api/events";
import type { DraftOut } from "../api/schema";
import { EventSummaryRow } from "../components/shared/EventSummaryRow";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { FileTextIcon, PlusIcon } from "../components/ui/Icons";
import { Modal } from "../components/ui/Modal";
import { formatEventTime } from "../utils/dates";

/** Route `/drafts` — Organizer's planned/unpublished events list (US-25). */
export function MyDraftsPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [drafts, setDrafts] = useState<DraftOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DraftOut | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadDrafts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const items = await fetchMyDrafts();
      setDrafts(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load drafts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDrafts();
  }, [loadDrafts]);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDraft(deleteTarget.id);
      setDrafts((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setDeleteTarget(null);
      setError(err instanceof Error ? err.message : "Could not delete draft");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="em-page em-page--list">
      <div className="em-page-header">
        <h1>My drafts</h1>
        <Button variant="primary" size="md" onClick={() => onNavigate("/events/new")}>
          <PlusIcon size={16} />
          <span>Create event</span>
        </Button>
      </div>

      {error && (
        <div style={{ marginBottom: "var(--space-4)" }}>
          <AlertBanner tone="danger">{error}</AlertBanner>
        </div>
      )}

      {loading ? (
        <p style={{ color: "var(--text-secondary)" }}>Loading your drafts...</p>
      ) : drafts.length === 0 ? (
        <EmptyState
          icon={<FileTextIcon size={22} />}
          title="No drafts yet"
          description="Start planning an event and save your progress anytime."
          action={
            <Button variant="primary" size="md" onClick={() => onNavigate("/events/new")}>
              Create event
            </Button>
          }
        />
      ) : (
        <div className="em-stack-md">
          {drafts.map((draft) => (
            <EventSummaryRow
              key={draft.id}
              title={draft.title}
              sport={draft.sport}
              startAt={draft.start_at}
              isDraft
              updatedLabel={`Updated ${formatEventTime(draft.updated_at, "Europe/Budapest")}`}
              onClick={() => onNavigate(`/events/${draft.id}/edit`)}
              actions={
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigate(`/events/${draft.id}/edit`)}
                  >
                    Continue editing
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setDeleteTarget(draft)}>
                    Delete
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}

      <Modal
        open={deleteTarget !== null}
        title="Are you sure?"
        onClose={() => setDeleteTarget(null)}
        actions={
          <>
            <Button variant="outline" size="md" onClick={() => setDeleteTarget(null)}>
              Keep draft
            </Button>
            <Button
              variant="danger"
              size="md"
              disabled={deleting}
              onClick={() => void handleConfirmDelete()}
            >
              Delete draft
            </Button>
          </>
        }
      >
        <p style={{ color: "var(--text-secondary)" }}>
          This will permanently delete <strong>{deleteTarget?.title || "Untitled draft"}</strong>.
        </p>
      </Modal>
    </div>
  );
}
