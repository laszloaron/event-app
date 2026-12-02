import { useState, type FormEvent } from "react";
import { login } from "../api/auth";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { FormField } from "../components/ui/FormField";
import { EyeIcon, EyeOffIcon, MapPinIcon } from "../components/ui/Icons";
import { TextInput } from "../components/ui/Inputs";
import { useAuth } from "../context/AuthContext";
import "./pages.css";

/** Route `/login` — Authenticates session via `/api/v1/auth/login` (US-06 AC 7). */
export function LoginPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { refreshMe } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await login({ username: username.trim(), password });
      await refreshMe();
      onNavigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="em-auth-page">
      <div className="em-brand" style={{ pointerEvents: "none" }}>
        <span className="em-brand-mark">
          <MapPinIcon size={17} />
        </span>
        <span>EventMap</span>
      </div>

      <form className="em-auth-card" onSubmit={(e) => void handleSubmit(e)}>
        <h2>Welcome back</h2>

        {error && <AlertBanner tone="danger">{error}</AlertBanner>}

        <FormField label="Username" htmlFor="login-username" required>
          <TextInput
            id="login-username"
            autoComplete="username"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </FormField>

        <FormField label="Password" htmlFor="login-password" required>
          <div className="em-password-wrap">
            <TextInput
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              style={{ paddingRight: 44 }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button
              variant="ghost"
              size="icon"
              className="em-password-toggle"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
            </Button>
          </div>
        </FormField>

        <Button type="submit" variant="primary" size="lg" disabled={submitting}>
          {submitting ? "Logging in..." : "Log in"}
        </Button>

        <p className="em-auth-footer">
          Don&apos;t have an account?{" "}
          <a
            href="/register"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/register");
            }}
          >
            Create an account
          </a>
        </p>
      </form>
    </div>
  );
}
