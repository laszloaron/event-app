import type { ReactNode } from "react";
import "./ui.css";

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

/** Reusable centered empty-state block for Search, My Events, Drafts, Inbox, and 404. */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="em-empty">
      <div className="em-empty-icon">{icon}</div>
      <h2>{title}</h2>
      <p className="em-empty-text">{description}</p>
      {action}
    </div>
  );
}
