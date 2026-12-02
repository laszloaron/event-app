import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function svgBase(size = 18): SVGProps<SVGSVGElement> {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
}

/** Magnifying glass icon for discovery search. */
export function SearchIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

/** Map pin icon for venues and markers. */
export function MapPinIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

/** Calendar icon for event dates and schedules. */
export function CalendarIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

/** Users icon for attendance count and capacity. */
export function UsersIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

/** Close X icon for modals, drawers, and clear buttons. */
export function CloseIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/** Funnel icon for filters button. */
export function FilterIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  );
}

/** Envelope / inbox icon for notifications. */
export function InboxIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

/** User profile icon for account navigation. */
export function UserIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <circle cx="12" cy="8" r="4" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </svg>
  );
}

/** Compass / map explore icon. */
export function CompassIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </svg>
  );
}

/** List icon for List tab and My events. */
export function ListIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}

/** Document / draft icon for My drafts and Audit log. */
export function FileTextIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8" />
    </svg>
  );
}

/** Plus icon for Create event and Add link buttons. */
export function PlusIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="M5 12h14M12 5v14" />
    </svg>
  );
}

/** External link arrow icon for Get tickets, Register, and social links. */
export function ExternalLinkIcon({ size = 16, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

/** Checkmark icon for Paid badges and checkboxes. */
export function CheckIcon({ size = 16, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/** Eye icon for password visibility toggle. */
export function EyeIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** Eye-off icon for hiding password. */
export function EyeOffIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}

/** Info circle icon for compact map markers and banners. */
export function InfoIcon({ size = 16, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

/** Warning triangle icon for danger/warning banners. */
export function AlertTriangleIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}

/** Shield check icon for admin moderation navigation. */
export function ShieldCheckIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

/** Left arrow icon for back links. */
export function ArrowLeftIcon({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...svgBase(size)} {...rest}>
      <path d="m12 19-7-7 7-7M19 12H5" />
    </svg>
  );
}
