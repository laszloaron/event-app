import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchMe, logout as apiLogout } from "../api/auth";
import { ApiError } from "../api/client";
import { fetchUnreadCount } from "../api/inbox";
import type { MeOut } from "../api/schema";

interface AuthContextValue {
  user: MeOut | null;
  loading: boolean;
  refreshMe: () => Promise<MeOut | null>;
  refreshUnreadCount: () => Promise<void>;
  logoutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Holds authenticated `/api/v1/me` session state and unread inbox counter across routes. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MeOut | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async (): Promise<MeOut | null> => {
    try {
      const me = await fetchMe();
      setUser(me);
      return me;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setUser(null);
        return null;
      }
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshUnreadCount = useCallback(async () => {
    try {
      const { count } = await fetchUnreadCount();
      setUser((prev) => (prev ? { ...prev, unread_count: count } : prev));
    } catch {
      // Ignore transient/401 unread polling errors
    }
  }, []);

  const logoutUser = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  return (
    <AuthContext.Provider value={{ user, loading, refreshMe, refreshUnreadCount, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Read current user session state (`null` for visitors). */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
