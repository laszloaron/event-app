import type { ReactNode } from "react";
import type { PriceOut, SportOut } from "../../api/schema";
import { formatEventTime } from "../../utils/dates";
import { Badge } from "../ui/Badge";
import "./shared.css";

export interface EventSummaryRowProps {
  title: string;
  sport: SportOut | null;
  startAt: string | null;
  timezone?: string;
  venueName?: string;
  price?: PriceOut | null;
  isFree?: boolean;
  isOngoing?: boolean;
  isCancelled?: boolean;
  hasPaid?: boolean;
  isDraft?: boolean;
  distanceKm?: number;
  updatedLabel?: string;
  onClick?: () => void;
  actions?: ReactNode;
}

/** Shared summary card row reused by Discovery List (US-23), My Events (US-07), and My Drafts (US-25). */
export function EventSummaryRow({
  title,
  sport,
  startAt,
  timezone = "Europe/Budapest",
  venueName,
  price,
  isFree,
  isOngoing = false,
  isCancelled = false,
  hasPaid = false,
  isDraft = false,
  distanceKm,
  updatedLabel,
  onClick,
  actions,
}: EventSummaryRowProps) {
  return (
    <article
      className={`em-summary-row ${onClick ? "em-summary-row--clickable" : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div className="em-summary-top">
        <div className="em-summary-badges">
          {isOngoing && (
            <Badge variant="ongoing" pulseDot>
              Ongoing
            </Badge>
          )}
          {isCancelled && <Badge variant="cancelled">Cancelled</Badge>}
          {isDraft && <Badge variant="draft">Draft</Badge>}
          {hasPaid && <Badge variant="paid-user">Paid</Badge>}
          {sport && <Badge variant="sport">{sport.name}</Badge>}
        </div>

        {!isDraft && (
          <Badge variant={isFree || !price ? "free" : "paid-price"}>
            {isFree || !price ? "Free" : `${price.amount} ${price.currency}`}
          </Badge>
        )}
        {updatedLabel && (
          <span style={{ fontSize: "var(--text-caption-size)", color: "var(--text-muted)" }}>
            {updatedLabel}
          </span>
        )}
      </div>

      <h3 className={`em-summary-title ${!title ? "em-summary-title--muted" : ""}`}>
        {title || "Untitled draft"}
      </h3>

      <div className="em-summary-bottom">
        <div className="em-summary-meta tabular-nums">
          <span>{startAt ? formatEventTime(startAt, timezone) : "Date not set"}</span>
          {venueName && (
            <>
              <span aria-hidden="true">·</span>
              <span>{venueName}</span>
            </>
          )}
          {typeof distanceKm === "number" && (
            <>
              <span aria-hidden="true">·</span>
              <span>{distanceKm.toFixed(1)} km</span>
            </>
          )}
        </div>

        {actions && (
          <div className="em-summary-actions" onClick={(e) => e.stopPropagation()}>
            {actions}
          </div>
        )}
      </div>
    </article>
  );
}
