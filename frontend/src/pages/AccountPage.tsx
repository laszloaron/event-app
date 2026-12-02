import { useState } from "react";
import { requestOrganizer } from "../api/auth";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import "./pages.css";

/** Route `/account` — User profile, role-based organizer request status, and logout (US-19, US-20). */
export function AccountPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { user, refreshMe, logoutUser } = useAuth();
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState("");

  if (!user) return null;

  async function handleRequestOrganizer() {
    setRequesting(true);
    setError("");
    try {
      await requestOrganizer();
      await refreshMe();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send request");
    } finally {
      setRequesting(false);
    }
  }

  return (
    <div className="em-page em-page--account">
      <div className="em-account-card">
        <div className="em-account-identity">
          <div className="em-avatar-lg">{user.username.slice(0, 2).toUpperCase()}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
              <h2>@{user.username}</h2>
              <Badge variant="info">{user.role}</Badge>
            </div>
            <span style={{ fontSize: "var(--text-body-size)", color: "var(--text-secondary)" }}>
              {user.email}
            </span>
          </div>
        </div>

        {error && <AlertBanner tone="danger">{error}</AlertBanner>}

        {/* US-19: Admins cannot request organizer role or create events */}
        {user.role === "attendee" && (
          <section className="em-account-box">
            <h3>Become an organizer</h3>
            {user.organizer_request_status === "pending" ? (
              <AlertBanner tone="warning">
                Organizer request pending — an admin will review your request shortly.
              </AlertBanner>
            ) : (
              <>
                {user.organizer_request_status === "rejected" && (
                  <AlertBanner tone="danger">
                    Your previous organizer request was not approved. You can submit a new request below.
                  </AlertBanner>
                )}
                <p style={{ fontSize: "var(--text-meta-size)", color: "var(--text-secondary)" }}>
                  Publish your own local sports events on EventMap once approved by an admin.
                </p>
                <div>
                  <Button
                    variant="primary"
                    size="md"
                    disabled={requesting}
                    onClick={() => void handleRequestOrganizer()}
                  >
                    {requesting ? "Sending..." : "Become an organizer"}
                  </Button>
                </div>
              </>
            )}
          </section>
        )}

        {user.role === "organizer" && (
          <section className="em-account-box">
            <AlertBanner tone="success">Approved Organizer</AlertBanner>
            <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
              <Button variant="primary" size="md" onClick={() => onNavigate("/events/new")}>
                Create event
              </Button>
              <Button variant="outline" size="md" onClick={() => onNavigate("/drafts")}>
                My drafts
              </Button>
            </div>
          </section>
        )}

        {user.role === "admin" && (
          <section className="em-account-box">
            <h3>Moderation</h3>
            <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
              <Button variant="outline" size="md" onClick={() => onNavigate("/admin/requests")}>
                Organizer requests
              </Button>
              <Button variant="outline" size="md" onClick={() => onNavigate("/admin/audit-log")}>
                Audit log
              </Button>
            </div>
          </section>
        )}

        <Button
          variant="outline"
          size="md"
          style={{ width: "100%" }}
          onClick={() => {
            void logoutUser().then(() => onNavigate("/login"));
          }}
        >
          Log out
        </Button>
      </div>
    </div>
  );
}
