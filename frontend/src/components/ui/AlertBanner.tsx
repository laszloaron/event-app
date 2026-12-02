import type { ReactNode } from "react";
import { AlertTriangleIcon, CheckIcon, InfoIcon } from "./Icons";
import "./ui.css";

export type AlertTone = "danger" | "warning" | "success" | "info";

export interface AlertBannerProps {
  tone: AlertTone;
  children: ReactNode;
  action?: ReactNode;
}

/** Inline banner for cancelled notices, preview mode, account status, and auth errors. */
export function AlertBanner({ tone, children, action }: AlertBannerProps) {
  const Icon =
    tone === "danger" || tone === "warning"
      ? AlertTriangleIcon
      : tone === "success"
        ? CheckIcon
        : InfoIcon;

  return (
    <div className={`em-alert em-alert--${tone}`} role="status">
      <div className="em-alert-content">
        <Icon size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>{children}</div>
      </div>
      {action}
    </div>
  );
}
