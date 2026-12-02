import type { SocialLinkSchema } from "../../api/schema";
import { ExternalLinkIcon } from "../ui/Icons";
import "./shared.css";

/** Horizontal wrapping row of organizer social chips (US-05, US-14). */
export function SocialLinksList({ links }: { links: SocialLinkSchema[] }) {
  if (links.length === 0) return null;
  return (
    <div className="em-social-links">
      {links.map((item, idx) => (
        <a
          key={`${item.label}-${idx}`}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="em-social-chip"
        >
          <span>{item.label}</span>
          <ExternalLinkIcon size={14} />
        </a>
      ))}
    </div>
  );
}
