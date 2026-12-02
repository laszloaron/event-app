import type { ReactNode } from "react";
import "./ui.css";

export type BadgeVariant =
  | "sport"
  | "free"
  | "paid-price"
  | "paid-user"
  | "ongoing"
  | "cancelled"
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "info";

export interface BadgeProps {
  variant: BadgeVariant;
  children: ReactNode;
  pulseDot?: boolean;
}

/** Reusable semantic status, sport, and price pill (ui_design.md §3.1). */
export function Badge({ variant, children, pulseDot = false }: BadgeProps) {
  return (
    <span className={`em-badge em-badge--${variant}`}>
      {pulseDot && <span className="em-badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Compact circular notification count pill (US-22). */
export function CounterBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="em-counter-badge tabular-nums" aria-label={`${count} unread`}>
      {count > 99 ? "99+" : count}
    </span>
  );
}
