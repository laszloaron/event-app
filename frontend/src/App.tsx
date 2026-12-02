import { useEffect } from "react";
import { AppShell } from "./components/layout/AppShell";
import { Button } from "./components/ui/Button";
import { EmptyState } from "./components/ui/EmptyState";
import { ShieldCheckIcon } from "./components/ui/Icons";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AccountPage } from "./pages/AccountPage";
import { AdminAuditLogPage } from "./pages/AdminAuditLogPage";
import { AdminRequestsPage } from "./pages/AdminRequestsPage";
import { DiscoveryListPage } from "./pages/DiscoveryListPage";
import { DiscoveryMapPage } from "./pages/DiscoveryMapPage";
import { EventCreatePage } from "./pages/EventCreatePage";
import { EventDetailPage } from "./pages/EventDetailPage";
import { EventEditPage } from "./pages/EventEditPage";
import { InboxPage } from "./pages/InboxPage";
import { LoginPage } from "./pages/LoginPage";
import { MyDraftsPage } from "./pages/MyDraftsPage";
import { MyEventsPage } from "./pages/MyEventsPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RegisterPage } from "./pages/RegisterPage";
import { useRouter } from "./router";

function RoleNotice({ title, description, onBack }: { title: string; description: string; onBack: () => void }) {
  return (
    <div className="em-page">
      <EmptyState
        icon={<ShieldCheckIcon size={22} />}
        title={title}
        description={description}
        action={
          <Button variant="primary" size="md" onClick={onBack}>
            Go to Map
          </Button>
        }
      />
    </div>
  );
}

function AppRoutes() {
  const { pathname, navigate } = useRouter();
  const { user, loading } = useAuth();

  // Redirect authenticated users away from /login or /register
  useEffect(() => {
    if (!loading && user && (pathname === "/login" || pathname === "/register")) {
      navigate("/");
    }
  }, [loading, user, pathname, navigate]);

  function renderRoute() {
    if (pathname === "/") return <DiscoveryMapPage onNavigate={navigate} />;
    if (pathname === "/list") return <DiscoveryListPage onNavigate={navigate} />;

    const detailMatch = pathname.match(/^\/events\/(\d+)$/);
    if (detailMatch) {
      return <EventDetailPage eventId={Number(detailMatch[1])} onNavigate={navigate} />;
    }

    if (pathname === "/login") return <LoginPage onNavigate={navigate} />;
    if (pathname === "/register") return <RegisterPage onNavigate={navigate} />;

    if (loading) {
      return (
        <div className="em-page">
          <p style={{ color: "var(--text-secondary)" }}>Loading...</p>
        </div>
      );
    }

    // Protected routes require login
    if (!user) {
      return <LoginPage onNavigate={navigate} />;
    }

    if (pathname === "/inbox") return <InboxPage onNavigate={navigate} />;
    if (pathname === "/account") return <AccountPage onNavigate={navigate} />;

    if (pathname === "/my-events") {
      if (user.role === "admin") {
        return (
          <RoleNotice
            title="Not available for admins"
            description="Admin accounts are limited to moderation and do not have a My events list."
            onBack={() => navigate("/")}
          />
        );
      }
      return <MyEventsPage onNavigate={navigate} />;
    }

    if (pathname === "/drafts") {
      if (user.role !== "organizer") {
        return (
          <RoleNotice
            title="Organizers only"
            description="Become an approved organizer from My account to plan and save drafts."
            onBack={() => navigate("/")}
          />
        );
      }
      return <MyDraftsPage onNavigate={navigate} />;
    }

    if (pathname === "/events/new") {
      if (user.role !== "organizer") {
        return (
          <RoleNotice
            title="Organizers only"
            description="Only approved organizers can create and publish events."
            onBack={() => navigate("/")}
          />
        );
      }
      return <EventCreatePage onNavigate={navigate} />;
    }

    const editMatch = pathname.match(/^\/events\/(\d+)\/edit$/);
    if (editMatch) {
      return <EventEditPage eventId={Number(editMatch[1])} onNavigate={navigate} />;
    }

    if (pathname === "/admin/requests") {
      if (user.role !== "admin") {
        return (
          <RoleNotice
            title="Admins only"
            description="This moderation page is restricted to admin accounts."
            onBack={() => navigate("/")}
          />
        );
      }
      return <AdminRequestsPage />;
    }

    if (pathname === "/admin/audit-log") {
      if (user.role !== "admin") {
        return (
          <RoleNotice
            title="Admins only"
            description="This moderation page is restricted to admin accounts."
            onBack={() => navigate("/")}
          />
        );
      }
      return <AdminAuditLogPage onNavigate={navigate} />;
    }

    return <NotFoundPage onNavigate={navigate} />;
  }

  return (
    <AppShell currentPath={pathname} onNavigate={navigate} user={user}>
      {renderRoute()}
    </AppShell>
  );
}

/** Root SPA component wrapped with AuthProvider. */
export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
