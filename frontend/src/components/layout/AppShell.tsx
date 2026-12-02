import type { ReactNode } from "react";
import type { MeOut } from "../../api/schema";
import { CounterBadge } from "../ui/Badge";
import { Button } from "../ui/Button";
import {
  CompassIcon,
  FileTextIcon,
  InboxIcon,
  ListIcon,
  MapPinIcon,
  PlusIcon,
  ShieldCheckIcon,
  UserIcon,
} from "../ui/Icons";
import "./layout.css";

export interface AppShellProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  user: MeOut | null;
  children: ReactNode;
}

/** Role-aware responsive navigation shell (ui_design.md §4.1, US-07/09/19/22/25). */
export function AppShell({ currentPath, onNavigate, user, children }: AppShellProps) {
  const isExplore = currentPath === "/" || currentPath === "/list";
  const role = user?.role ?? null;
  const isAttendeeOrOrganizer = role === "attendee" || role === "organizer";
  const isOrganizer = role === "organizer";
  const isAdmin = role === "admin";
  const unreadCount = user?.unread_count ?? 0;

  return (
    <div className="em-shell">
      <header className="em-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-5)", height: "100%" }}>
          <button type="button" className="em-brand" onClick={() => onNavigate("/")}>
            <span className="em-brand-mark">
              <MapPinIcon size={17} />
            </span>
            <span>EventMap</span>
          </button>

          <nav className="em-topbar-nav" aria-label="Main navigation">
            <button
              type="button"
              className={`em-nav-link ${isExplore ? "em-nav-link--active" : ""}`}
              onClick={() => onNavigate("/")}
            >
              Explore
            </button>
            {isAttendeeOrOrganizer && (
              <button
                type="button"
                className={`em-nav-link ${currentPath === "/my-events" ? "em-nav-link--active" : ""}`}
                onClick={() => onNavigate("/my-events")}
              >
                My events
              </button>
            )}
            {isOrganizer && (
              <button
                type="button"
                className={`em-nav-link ${currentPath === "/drafts" ? "em-nav-link--active" : ""}`}
                onClick={() => onNavigate("/drafts")}
              >
                My drafts
              </button>
            )}
            {isAdmin && (
              <>
                <button
                  type="button"
                  className={`em-nav-link ${currentPath === "/admin/requests" ? "em-nav-link--active" : ""}`}
                  onClick={() => onNavigate("/admin/requests")}
                >
                  Requests
                </button>
                <button
                  type="button"
                  className={`em-nav-link ${currentPath === "/admin/audit-log" ? "em-nav-link--active" : ""}`}
                  onClick={() => onNavigate("/admin/audit-log")}
                >
                  Audit log
                </button>
              </>
            )}
          </nav>
        </div>

        <div className="em-topbar-actions">
          {isOrganizer && (
            <Button variant="primary" size="sm" onClick={() => onNavigate("/events/new")}>
              <PlusIcon size={16} />
              <span className="em-desktop-only">Create event</span>
              <span className="em-mobile-only">Create</span>
            </Button>
          )}

          {user ? (
            <>
              <div className="em-inbox-btn em-desktop-only">
                <Button variant="ghost" size="icon" aria-label="Inbox" onClick={() => onNavigate("/inbox")}>
                  <InboxIcon size={20} />
                </Button>
                <span className="em-inbox-badge-wrap">
                  <CounterBadge count={unreadCount} />
                </span>
              </div>

              <button
                type="button"
                className="em-account-pill em-desktop-only"
                onClick={() => onNavigate("/account")}
              >
                <span className="em-avatar-sm">{user.username.slice(0, 2).toUpperCase()}</span>
                <span>@{user.username}</span>
              </button>
            </>
          ) : (
            <div className="em-topbar-actions">
              <Button variant="outline" size="sm" onClick={() => onNavigate("/login")}>
                Log in
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="em-desktop-only"
                onClick={() => onNavigate("/register")}
              >
                Register
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="em-shell-main">{children}</main>

      <nav className="em-bottom-nav" aria-label="Mobile navigation">
        {!user && (
          <>
            <button
              type="button"
              className={`em-bottom-tab ${isExplore ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/")}
            >
              <CompassIcon size={20} />
              <span>Explore</span>
            </button>
            <button
              type="button"
              className={`em-bottom-tab ${currentPath === "/login" ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/login")}
            >
              <UserIcon size={20} />
              <span>Log in</span>
            </button>
            <button
              type="button"
              className={`em-bottom-tab ${currentPath === "/register" ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/register")}
            >
              <PlusIcon size={20} />
              <span>Register</span>
            </button>
          </>
        )}

        {isAttendeeOrOrganizer && (
          <>
            <button
              type="button"
              className={`em-bottom-tab ${isExplore ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/")}
            >
              <CompassIcon size={20} />
              <span>Explore</span>
            </button>
            <button
              type="button"
              className={`em-bottom-tab ${currentPath === "/my-events" ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/my-events")}
            >
              <ListIcon size={20} />
              <span>My events</span>
            </button>
            {isOrganizer && (
              <button
                type="button"
                className={`em-bottom-tab ${currentPath === "/drafts" ? "em-bottom-tab--active" : ""}`}
                onClick={() => onNavigate("/drafts")}
              >
                <FileTextIcon size={20} />
                <span>Drafts</span>
              </button>
            )}
            <button
              type="button"
              className={`em-bottom-tab ${currentPath === "/inbox" ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/inbox")}
            >
              <InboxIcon size={20} />
              <span className="em-bottom-tab-badge">
                <CounterBadge count={unreadCount} />
              </span>
              <span>Inbox</span>
            </button>
            <button
              type="button"
              className={`em-bottom-tab ${currentPath === "/account" ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/account")}
            >
              <UserIcon size={20} />
              <span>Account</span>
            </button>
          </>
        )}

        {isAdmin && (
          <>
            <button
              type="button"
              className={`em-bottom-tab ${isExplore ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/")}
            >
              <CompassIcon size={20} />
              <span>Explore</span>
            </button>
            <button
              type="button"
              className={`em-bottom-tab ${currentPath === "/admin/requests" ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/admin/requests")}
            >
              <ShieldCheckIcon size={20} />
              <span>Requests</span>
            </button>
            <button
              type="button"
              className={`em-bottom-tab ${currentPath === "/admin/audit-log" ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/admin/audit-log")}
            >
              <FileTextIcon size={20} />
              <span>Audit</span>
            </button>
            <button
              type="button"
              className={`em-bottom-tab ${currentPath === "/inbox" ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/inbox")}
            >
              <InboxIcon size={20} />
              <span className="em-bottom-tab-badge">
                <CounterBadge count={unreadCount} />
              </span>
              <span>Inbox</span>
            </button>
            <button
              type="button"
              className={`em-bottom-tab ${currentPath === "/account" ? "em-bottom-tab--active" : ""}`}
              onClick={() => onNavigate("/account")}
            >
              <UserIcon size={20} />
              <span>Account</span>
            </button>
          </>
        )}
      </nav>
    </div>
  );
}
