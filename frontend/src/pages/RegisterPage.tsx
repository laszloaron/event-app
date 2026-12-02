import { useState, type FormEvent } from "react";
import { register } from "../api/auth";
import { ApiError } from "../api/client";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { FormField } from "../components/ui/FormField";
import { EyeIcon, EyeOffIcon, MapPinIcon } from "../components/ui/Icons";
import { TextInput } from "../components/ui/Inputs";
import { useAuth } from "../context/AuthContext";
import "./pages.css";

/** Route `/register` — Account registration calling `/api/v1/auth/register`. */
export function RegisterPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { refreshMe } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setGeneralError("");
    try {
      await register({ username: username.trim(), email: email.trim(), password });
      await refreshMe();
      onNavigate("/");
    } catch (err) {
      if (err instanceof ApiError && err.field) {
        setFieldErrors({ [err.field]: err.detail });
      } else {
        setGeneralError(err instanceof Error ? err.message : "Could not register");
      }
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
        <h2>Create your account</h2>

        {generalError && <AlertBanner tone="danger">{generalError}</AlertBanner>}

        <FormField label="Username" htmlFor="reg-username" required error={fieldErrors.username}>
          <TextInput
            id="reg-username"
            autoComplete="username"
            placeholder="Choose a username"
            hasError={Boolean(fieldErrors.username)}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </FormField>

        <FormField label="Email" htmlFor="reg-email" required error={fieldErrors.email}>
          <TextInput
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            hasError={Boolean(fieldErrors.email)}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </FormField>

        <FormField label="Password" htmlFor="reg-password" required error={fieldErrors.password}>
          <div className="em-password-wrap">
            <TextInput
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              style={{ paddingRight: 44 }}
              hasError={Boolean(fieldErrors.password)}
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
          {submitting ? "Creating account..." : "Register"}
        </Button>

        <p className="em-auth-footer">
          Already have an account?{" "}
          <a
            href="/login"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/login");
            }}
          >
            Log in
          </a>
        </p>
      </form>
    </div>
  );
}
