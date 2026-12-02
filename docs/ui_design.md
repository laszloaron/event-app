# EventMap – Frontend UX/UI Design Specification

This document defines the visual design, reusable styling tokens, component hierarchy, element placement/sizing, and URL routing (with resulting folder structure) for the EventMap frontend. Every design choice is grounded in [user_stories.md](user_stories.md) (`US-01`–`US-25`), [specification.md](specification.md), and [architecture.md](architecture.md).

This specification covers **visual look, layout, and composition only**—no application logic or technical state details.

---

## 1. UX Philosophy & Design Grounding

| Principle | Concrete Design Rule | Grounding |
|---|---|---|
| **Mobile-first thumb ergonomics** | Primary navigation sits at the bottom on mobile (`< 768px`); primary Event Card and Form actions sit in a sticky bottom bar within easy thumb reach. | [specification.md](specification.md) §1, [frontend/AGENTS.md](../frontend/AGENTS.md) |
| **Reliable touch targets** | Every tappable control (buttons, map markers, cluster pins, close `×` buttons, checkboxes) has at least a `44×44px` hit area. | `US-12` AC 4 |
| **Map-first spatial calm** | Map markers display only title + small icon; Event Cards hide empty optional fields so users are never distracted by blank sections or visual noise. | `US-12`, `US-14` |
| **Consistent card identity** | The exact same Event Card layout opens whether entered from the Map, List tab, My Events, Inbox, Form Preview, or a shared URL. | `US-11`, `US-15` |
| **Role-minimalist interface** | Controls outside the current user's role are completely omitted rather than merely disabled, keeping every screen focused and uncluttered. | `US-09`, `US-19`, `US-20`, `US-25` |

---

## 2. Reusable Styling System (Design Tokens)

All components share a single centralized styling foundation (`styles/tokens.css` and `styles/global.css`) so spacing, colors, typography, and shadows remain consistent across the app.

### 2.1 Typography (Google Fonts)
- **Display / Headings**: `'Plus Jakarta Sans', system-ui, sans-serif` — clean, geometric, modern athletic feel.
- **Body / Controls**: `'Inter', system-ui, sans-serif` — crisp legibility at small sizes (`12px`–`14px` metadata), paired with `tabular-nums` for times, distances, prices, and attendee counts.

| Token | Size / Line-Height | Weight | Usage |
|---|---|---|---|
| `--text-h1` | `24px / 32px` | `700` | Page titles (`My events`, `My drafts`, `Inbox`), Event Card title |
| `--text-h2` | `18px / 26px` | `600` | Section titles, Modal headers, Login/Register card headings |
| `--text-h3` | `16px / 22px` | `600` | Event list row titles, Form section card headers |
| `--text-body` | `14px / 21px` | `400` | Descriptions, sport explainers, inbox notification copy |
| `--text-meta` | `13px / 18px` | `500` | Dates/times, venues, attendee counts, form labels |
| `--text-caption` | `12px / 16px` | `500` | Status pills, inline red field errors, helper hints |

### 2.2 Color Palette
| Token | Hex | Visual Role & Grounding |
|---|---|---|
| `--bg-canvas` | `#F8FAFC` | Neutral cool off-white page canvas so white cards stand out cleanly |
| `--bg-surface` | `#FFFFFF` | Cards, modals, drawers, inputs, top/bottom navigation bars |
| `--bg-subtle` | `#F1F5F9` | Segmented control tracks, secondary button fills, metadata summary boxes |
| `--text-primary` | `#0F172A` | Headings, event titles, primary labels (high contrast outdoors on mobile) |
| `--text-secondary` | `#475569` | Venue addresses, timestamps, body copy |
| `--text-muted` | `#94A3B8` | Input placeholders, `"No description yet"` italic text (`US-05`) |
| `--color-primary` | `#2563EB` | Primary CTAs (`I'm going`, `Publish`, `Log in`), active tabs, map clusters |
| `--color-primary-hover` | `#1D4ED8` | Hover / press state on primary controls |
| `--color-primary-soft` | `#EFF6FF` | Unread inbox card tint (`US-22`), active filter chip fill |
| `--color-success` | `#059669` | `"Paid"` tag (`US-08`), `"Free"` tag, `"Approved"` badge, `"Approve"` CTA |
| `--color-success-soft` | `#ECFDF5` | Background fill for success badges and banners |
| `--color-warning` | `#D97706` | `"Ongoing"` live indicator (`US-01`/`23`), `"Pending"` organizer badge (`US-20`), edit indicators |
| `--color-warning-soft` | `#FFFBEB` | Background fill for ongoing and pending status banners |
| `--color-danger` | `#DC2626` | `"Cancelled"` label (`US-11`), inline field errors (`US-09`/`16`), `"Cancel event"`, `"Delete"`, `"Reject"` |
| `--color-danger-soft` | `#FEF2F2` | Cancelled banner fill and danger hover tint |
| `--border-default` | `#E2E8F0` | `1px` crisp dividers and card outlines |
| `--border-input` | `#CBD5E1` | `1px` input and outline-button borders |
| `--border-focus` | `#2563EB` | `2px` focus ring for keyboard and accessibility clarity |

### 2.3 Spacing, Radii, Shadows & Breakpoints
- **Spacing scale (`4px` base)**: `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`.
- **Border Radii**:
  - `--radius-sm: 8px` — form inputs, small buttons, inline diff boxes
  - `--radius-md: 12px` — list row cards, alert banners, embedded map pin-picker
  - `--radius-lg: 16px` — modals, auth cards, Event Card container (`20px` top corners on mobile sheet)
  - `--radius-pill: 9999px` — badges, map event pills, cluster pins, segmented tracks
- **Elevations**:
  - `--shadow-card`: `0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)`
  - `--shadow-float`: `0 8px 24px rgba(15, 23, 42, 0.14)` (floating search bar, map markers, modals)
- **Breakpoints**:
  - **Mobile** (`< 768px`): Single-column layouts, fixed bottom tab bar, bottom-sheet Event Card & filter drawer.
  - **Tablet / Desktop** (`>= 768px`): Sticky top navigation bar, centered modals (`560px` card / `440px` dialog), 2-column form date/venue pairs, `720px` max-width list containers.

---

## 3. Reusable Building-Block Components

Small, single-purpose UI primitives compose into shared domain components, which in turn compose into pages—eliminating visual duplication and reducing complexity.

### 3.1 UI Primitives

1. **`Button`**
   - **Variants**:
     - `primary`: Solid `#2563EB`, white text — reserved for the single main action (`I'm going`, `Publish`, `Log in`, `Create event`).
     - `secondary`: `#F1F5F9` fill, `#0F172A` text — supporting actions (`Save as draft`, `Edit`).
     - `outline`: `#FFFFFF` fill, `1px` `#CBD5E1` border — external or secondary options (`Preview`, `Get tickets`, `Register`, `Continue editing`).
     - `danger`: White or soft-red fill, `#DC2626` border/text — destructive or withdrawal actions (`Cancel my attendance`, `Cancel event`, `Delete`, `Reject`).
     - `ghost`: Transparent fill, subtle hover tint — low-emphasis actions (`Clear filters`, `Close ×`).
   - **Sizes**:
     - `sm`: `height: 36px`, `padding: 0 12px`, `13px` semibold — inline row buttons (`Remove from my events`, `Delete`).
     - `md` (default): `height: 44px`, `padding: 0 18px`, `14px` semibold — standard accessible touch height for Event Card footer, forms, and dialogs.
     - `lg`: `height: 48px`, `width: 100%`, `15px` semibold — full-width Login/Register CTA and primary mobile actions.
     - `icon`: `44×44px` square/circle (`min-width: 44px`, `min-height: 44px`) — close `×`, inbox icon button, password show/hide toggle.

2. **`Badge` (Status & Category Pill)**
   - Compact pill (`height: 24px`, `padding: 0 10px`, `12px` semibold, `--radius-pill`):
     - `sport`: `#F1F5F9` background with `14px` sport icon + sport name.
     - `free`: `#ECFDF5` background, `#059669` text (`"Free"`).
     - `paid-price`: White background, `1px` `#E2E8F0` border (`"2 500 HUF"`).
     - `paid-user`: `#ECFDF5` background, `#059669` text with checkmark (`"Paid"`, `US-08`).
     - `ongoing`: `#FFFBEB` background, `#D97706` text with `6px` pulsing dot + `"Ongoing"` (`US-01`, `US-23`).
     - `cancelled`: `#FEF2F2` background, `#DC2626` text (`"Cancelled"`, `US-11`).
     - `draft` / `pending` / `approved` / `rejected`: Semantic status colors (`#F1F5F9`, `#FFFBEB`, `#ECFDF5`, `#FEF2F2`).
     - `counter`: `18×18px`–`20×20px` `#DC2626` circle with centered bold white count, anchored to the top-right of the Inbox icon (`US-22`).

3. **`FormField` & Inputs (`TextInput`, `TextArea`, `Select`, `DateTimeInput`, `Checkbox`)**
   - **Layout**: Top label (`13px` semibold `#0F172A`) with right-aligned muted `"Optional"` caption for non-required fields (`US-09`), input control below, helper text or red error slot underneath.
   - **Input dimensions**: `height: 44px` for single-line inputs/selects/date-time pickers; `min-height: 96px` for textareas; `12px` horizontal padding; `1px` `#CBD5E1` border; `--radius-sm`.
   - **Error appearance**: `1.5px` `#DC2626` border + `12px` red error message directly below the field (`US-04`, `US-09`, `US-16`).
   - **`Checkbox`**: `20×20px` rounded square inside a `44px`-tall tappable label row (used for `"I have paid"`, `US-08`).

4. **`SegmentedControl`**
   - Rounded pill track (`height: 40px`–`44px`, `#F1F5F9` fill, `4px` inner padding, `--radius-pill` or `--radius-md`) containing equal-width options; selected option uses `#FFFFFF` fill + subtle shadow.
   - **Reused in**: `Map | List` switcher (`US-23`), Date preset selector (`Today | This weekend | All upcoming | Custom`), Price filter (`All | Free | Paid`), Event Form price toggle (`Free | Paid`), Admin request status filter (`Pending | Approved | Rejected`).

5. **`Modal` (Centered Dialog)**
   - Backdrop `rgba(15, 23, 42, 0.5)`, centered white card (`max-width: 440px`, `width: calc(100% - 32px)`, `padding: 24px`, `--radius-lg`, `--shadow-float`).
   - Top title (`18px` bold), concise body text or single form field, bottom-right `md` button pair (`Cancel` outline + `Confirm` primary/danger).
   - **Reused in**: `"Are you sure?"` confirmations (`US-06`, `US-10`, `US-25`), Location-denied City Prompt (`US-04`), Admin Cancel Reason dialog (`US-18`).

6. **`AlertBanner`**
   - Full-width rounded box (`padding: 12px 16px`, `--radius-md`, `1px` semantic border, left `18px` icon, `14px` text, optional trailing action).
   - **Reused in**: Event Card `"Cancelled"` banner (`US-11`), Event Card `"Preview"` banner (`US-15`), My Account organizer status banner (`US-20`), Login/Form error summary.

7. **`EmptyState`**
   - Centered stack (`padding: 40px 24px`, `max-width: 360px` centered): `48×48px` soft icon circle, `18px` heading, `14px` secondary guidance line, optional `md` CTA button.
   - **Reused in**: Discovery `"No events found"` (`US-03`), My Events empty (`US-07`), My Drafts empty (`US-25`), Inbox empty (`US-22`), Admin Requests empty (`US-21`).

### 3.2 Shared Domain Sub-Components

1. **`EventSummaryRow`**
   - White card (`--radius-md`, `1px` `#E2E8F0` border, `padding: 14px 16px`, full width inside a `720px` list column, `--shadow-card`).
   - **Top row**: Left `Badge` cluster (`Ongoing`, `Cancelled`, `Paid`, `Draft`, `Sport`) + right-aligned price badge (`"Free"` or `"2 500 HUF"`).
   - **Middle**: Event title (`16px` semibold `#0F172A`, up to 2 lines).
   - **Bottom metadata row**: Start date/time in venue local timezone + `"·"` + Venue name + optional distance (`"2.1 km"`).
   - **Trailing action slot**: Supports `sm` contextual buttons (`Remove from my events` on cancelled rows in My Events `US-07`; `Continue editing` + `Delete` in My Drafts `US-25`).
   - **Reused in**: List Tab (`US-23`), My Events (`US-07`), My Drafts (`US-25`).

2. **`MapCanvas`**
   - Shared Leaflet + OpenStreetMap visual frame supporting two modes:
     - **Discovery Mode (`US-01`, `US-12`, `US-13`)**: Full-bleed viewport map with `44×44px` zoom/re-center floating controls, compact event pills, and cluster markers.
     - **Pin-Picker Mode (`US-09`)**: Embedded form map (`height: 240px` mobile / `280px` desktop, `--radius-md`, `1px` `#CBD5E1` border) with a draggable/clickable venue pin and coordinate summary badge underneath.

3. **`DiffChangeList`**
   - Compact `#F8FAFC` rounded box (`padding: 10px 12px`, `--radius-sm`, `1px` `#E2E8F0` border) listing changed fields row by row: `Field label:` `old value` (muted/struck) `→` `new value` (bold `#0F172A`).
   - **Reused in**: In-App Inbox update notifications (`US-22`) and Admin Audit Log entries (`US-17`).

---

## 4. Main Screens & Composite Components

### 4.1 Menu & App Navigation Shell
The navigation shell adapts to screen width and user role (`US-07`, `US-09`, `US-19`, `US-22`, `US-25`):

- **Desktop / Tablet (`>= 768px`) — Sticky Top Bar (`height: 60px`, `#FFFFFF`, `1px` bottom border)**:
  - **Left**: EventMap brand mark + wordmark (`20px` bold) followed by horizontal links with a `2px` Cobalt bottom underline on the active route:
    - *All roles*: `Explore`
    - *Attendee & Organizer*: `My events`
    - *Organizer only*: `My drafts`
    - *Admin only*: `Requests` · `Audit log`
  - **Right**:
    - *Organizer only*: `"+ Create event"` (`Button` `primary` `sm`).
    - *Logged-in (Attendee, Organizer, Admin)*: Inbox envelope `icon` button (`44×44px`) with top-right red `counter` badge (`US-22`) + Account pill (`32×32px` initials circle + `@username`).
    - *Visitor*: `"Log in"` (`outline` `sm`) + `"Register"` (`primary` `sm`).

- **Mobile (`< 768px`) — Compact Top Bar + Fixed Bottom Tab Bar**:
  - **Top Bar (`height: 52px`, `#FFFFFF`, `1px` bottom border)**: Left = EventMap logo mark; Right = `"+ Create"` (`sm` `primary`, Organizer only) or `"Log in"` (`sm` `outline`, Visitor only).
  - **Bottom Tab Bar (`height: 60px` + safe area, fixed bottom, `#FFFFFF`, `1px` top border, evenly distributed `44×44px+` tabs with `20px` icon + `11px` label)**:
    - *Visitor*: `Explore` · `Log in` · `Register`
    - *Attendee*: `Explore` · `My events` · `Inbox` (with badge) · `Account`
    - *Organizer*: `Explore` · `My events` · `Drafts` · `Inbox` (with badge) · `Account`
    - *Admin*: `Explore` · `Requests` · `Audit` · `Inbox` (with badge) · `Account`

---

### 4.2 The Map (`/`), Search & Filters, City Prompt, and List Tab (`/list`)

- **Discovery Toolbar (Docked above map/list)**:
  - **Row 1**:
    - Search `TextInput` (`height: 44px`, flex-1, magnifying glass icon left, placeholder `"Search sports events..."`, `44×44px` clear `×` icon right when populated — `US-24`).
    - `Map | List` `SegmentedControl` (`width: 140px`–`160px` — `US-23`).
    - `"Filters"` `outline` button (`height: 44px`, funnel icon + active filter badge count e.g. `Filters (2)` — `US-02`).
  - **Row 2 (Status Strip, `height: 32px`)**:
    - Left: Result count (`"12 events"` — always matches visible map total and list length per `US-02`/`US-23`).
    - Right: Active location chip (`"Near you · 10 km"` or `"Budapest · 10 km"`, clickable to change city `US-04`).

- **Filter Panel (`US-01`, `US-02`, `US-03`)**:
  - Slides up as a bottom sheet (`max-height: 75dvh`, `--radius-lg` top corners) on mobile; opens as a floating panel (`width: 340px`, `--shadow-float`) anchored under the Filters button on desktop.
  - **Controls (top to bottom)**:
    1. **Sport**: Multi-select pill chips (`Pentathlon`, `Fencing`, `Football`, …) with active `#EFF6FF` fill + `#2563EB` border.
    2. **Date**: `SegmentedControl` (`Today` [default `US-01`] | `This weekend` | `All upcoming` | `Custom`). Selecting `Custom` reveals two `DateTimeInput` date boxes (`From` / `To`).
    3. **Price**: `SegmentedControl` (`All` | `Free` | `Paid`). Selecting `All` or `Paid` displays an optional `"Max price"` numeric input underneath.
    4. **Distance radius**: 4-option pill row (`5 km` | `10 km` [default `US-01`] | `25 km` | `50 km`).
  - **Sticky Panel Footer**: `"Clear filters"` (`ghost` `md`) left + `"Apply"` (`primary` `md`) right.

- **Map Canvas & Markers (`US-01`, `US-12`, `US-13`)**:
  - `MapCanvas` fills `100%` of the remaining viewport height below the Discovery Toolbar.
  - **Single Event Marker (`US-12`)**:
    - Compact white pill (`height: 32px`, `padding: 0 10px`, `--radius-pill`, `1px` `#E2E8F0` border, `--shadow-float`) centered inside an invisible `44×44px` minimum tap target.
    - Contains: `16×16px` info/sport icon on the left (plus a `6px` pulsing amber dot if ongoing) + event title (`13px` semibold `#0F172A`, `max-width: 140px`, single-line truncated with `…`). No price, time, or extra fields appear on the map.
  - **Group / Cluster Marker (`US-13`)**:
    - `44×44px` solid `#2563EB` circle with `2px` white ring, `--shadow-float`, and centered white bold count (`"5"`).
    - When events share the exact same venue coordinates, tapping opens a compact **Venue Events Popover** (`max-width: 280px`, white card, `--shadow-float`) listing each event's title + start time; tapping any item opens its `EventCard`.

- **Location-Denied City Prompt (`US-04`)**:
  - Centered `Modal` (`max-width: 380px`) shown when geolocation is denied:
    - Heading: `"Where should we search?"`
    - `TextInput` (`height: 44px`, placeholder `"Enter city name, e.g. Budapest"`).
    - Red inline error `"City not found"` directly under input when lookup fails (`US-04` AC 3).
    - `"Set city"` (`md` `primary` full-width button).

- **No Results State (`US-03`)**:
  - Centered `EmptyState` (floating card over the map, or centered in the List view):
    - Heading: `"No events found"`
    - Subtitle: `"Try widening your distance radius or changing your filters."`
    - Action: `"Reset filters"` (`md` `secondary` button).
    - Discovery Toolbar and Filters remain visible and editable.

- **List Tab (`/list`, `US-23`)**:
  - Shares the exact Discovery Toolbar above a centered single-column scrollable list (`max-width: 720px`, `16px` horizontal padding, `12px` vertical gap between `EventSummaryRow` cards).
  - Ongoing events sit at the top with `"Ongoing"` badges, followed chronologically by upcoming events.

---

### 4.3 Event Card (`US-05`, `US-06`, `US-08`, `US-10`, `US-11`, `US-14`, `US-15`, `US-16`, `US-17`, `US-18`, `US-19`)

- **Size & Placement**:
  - **Overlay Mode** (opened from Map, List, My Events, Inbox, or Form Preview): **Not a full-screen window** — renders as a centered modal card (`max-width: 560px`, `width: calc(100% - 32px)`, `max-height: 88vh`, `--radius-lg`, `--shadow-float`) on tablet/desktop, and a bottom-anchored sheet (`max-height: 92dvh`, `20px` top corner radius) on mobile so the map context remains visibly preserved behind it (`US-11`).
  - **Direct Link Mode** (`/events/:id`): Same `560px` card centered on `#F8FAFC` canvas with a `"← Back to map"` header link (`US-11`).

- **Visual Anatomy (Top to Bottom)**:
  1. **Sticky Card Header (`padding: 20px 20px 14px`, `1px` bottom border)**:
     - Top-right: `44×44px` `×` close button (`ghost` `icon` — returns user to exact previous view/zoom/filters per `US-11`).
     - Badge row (`8px` gap, wraps cleanly): `"Cancelled"` (`danger`, if cancelled), `"Draft preview"` / `"Draft"` (if preview/draft), `"Ongoing"` (`ongoing`, if live), `"Paid"` (`paid-user`, if ticked by user), `Sport` pill, and `Price` pill (`"Free"` or `"2 500 HUF"`).
     - Event Title (`--text-h1`, `24px` bold `#0F172A`, padding-right `48px` so it never collides with `×`).
     - Organizer line (`13px` `#475569`): `"Organized by @username"`.
  2. **Cancelled Alert (only when cancelled, `US-11`, `US-14`, `US-18`)**:
     - Full-width red `AlertBanner` directly beneath header: `"This event has been cancelled"` (plus cancel reason if provided).
  3. **Scrollable Body (`padding: 16px 20px`, `16px` vertical section spacing)**:
     - **Key Details Box** (`#F8FAFC` background, `--radius-md`, `padding: 14px`, `10px` row spacing):
       - **Date & Time**: Calendar icon + formatted start–end in venue local timezone + timezone name (`US-05`).
       - **Venue**: Pin icon + bold venue name + street address below (`US-05`).
       - **Attendance**: Users icon + `"18 going"` (or `"18 / 30 spots"` when capacity is set, `US-11` AC 3).
     - **About this event (`description`)**: Subheading + body paragraph. **Completely hidden** when empty (`US-14`).
     - **About the sport (`sport_explainer`)**: Subheading + body paragraph; shows muted italic `"No description yet"` when empty (`US-05` AC 2).
     - **Organizer links (`social_links`)**: Horizontal wrapping row of `sm` `outline` pill links (`Facebook`, `Instagram`, `Website`, … with external-link icon). **Completely hidden** when empty (`US-14`).
  4. **Sticky Bottom Footer (`padding: 14px 20px`, `#FFFFFF`, `1px` top border)**:
     - *Payment Tick Row* (shown **only** to logged-in non-admin users on non-cancelled paid events, `US-08`, `US-19`): `"I have paid"` `Checkbox` (`44px` tap target) with muted caption `"Private — only visible to you"`.
     - *Primary Action Row* (`10px` gap; hidden if cancelled `US-14`):
       - **Medium-sized primary button** (`md`, `height: 44px`, `flex: 1`, `min-width: 140px`): `"I'm going"` (`primary`) or `"Cancel my attendance"` (`danger` outline — opens `"Are you sure?"` `Modal`, `US-06`), or disabled `"Event is full"` if at capacity. Hidden for Admin (`US-19`).
       - `"Get tickets"` (`md` `outline` with external icon) placed directly beside `"I'm going"` — shown **only** when `ticket_url` exists (`US-08`, `US-14`, visible to Admin `US-19`).
       - `"Register"` (`md` `outline` with external icon) — shown **only** when `registration_url` exists (`US-14`, visible to Admin `US-19`).
     - *Owner / Admin Management Row* (shown **only** when `can_edit`, `can_cancel`, `can_publish`, or `can_delete` is true, `US-16`/`17`/`18`/`25`):
       - Thin top divider + compact row: `"Edit"` (`sm` `secondary`), `"Cancel event"` (`sm` `danger` — opens `"Are you sure?"` modal for Organizer, or required-Reason modal for Admin), plus `"Publish"` / `"Delete draft"` on drafts.
     - *Preview Mode Footer (`US-15`)*:
       - `"Preview mode — not yet published"` muted caption + `"← Back to editing"` (`md` `primary` button).

---

### 4.4 Event Registration / Creation & Edit Form (`US-09`, `US-15`, `US-16`, `US-17`, `US-25`)

- **Container**: Centered `max-width: 680px` single-column layout on `#F8FAFC` canvas, `padding: 24px 16px 96px` (room for sticky bottom action bar).
- **Page Header**: `"Create event"` / `"Edit draft"` / `"Edit event"` (`--text-h1`).
- **Grouped Card Sections (`16px` vertical gap between white `CardContainer` blocks, `padding: 20px`)**:
  1. **Card 1 — Core Details**:
     - `Title *`: Full-width `TextInput` (`3–100` chars, helper `"3–100 characters"`).
     - `Sport *`: Full-width `Select` dropdown (`Pentathlon`, `Fencing`, `Football`, …).
  2. **Card 2 — Schedule**:
     - 2-column grid (`1-column` on `< 640px`, `12px` gap): `Start date & time *` | `End date & time *` (`DateTimeInput`).
  3. **Card 3 — Venue & Location**:
     - 2-column grid (`1-column` on `< 640px`, `12px` gap): `Venue name *` | `Venue address *` (`TextInput`).
     - **Venue Pin Picker**: `MapCanvas` in Pin-Picker Mode (`height: 240px` mobile / `280px` desktop) with caption `"Click or drag pin to set exact venue coordinates"` and small coordinate badge below.
  4. **Card 4 — Price & Tickets**:
     - `Price *`: `SegmentedControl` (`Free` | `Paid`).
     - When `Paid` is active, reveals:
       - 2-column row: `Amount *` (`TextInput` numeric) + `Currency *` (`TextInput`, 3-letter e.g. `HUF`, `EUR`).
       - `Ticket link` (`TextInput` URL, marked `Optional`) — **hidden completely** when `Free` is selected (`US-09` AC 6).
  5. **Card 5 — Optional Details & Links** (every field labeled `Optional`):
     - `Capacity`: Numeric `TextInput` (placeholder `"Unlimited"`).
     - `Description`: `TextArea` (4 rows).
     - `Sport explainer`: `TextArea` (3 rows, helper `"Helps newcomers understand the sport"`).
     - `Registration link`: `TextInput` URL.
     - `Organizer social links`: Dynamic repeatable rows (`[Label input e.g. Instagram]` + `[URL input]` + `[44×44px Remove ×]`) followed by `"+ Add social link"` (`sm` `outline` button).
- **Inline Validation (`US-09`, `US-16`)**:
  - Invalid values highlight the field with a `1.5px` `#DC2626` border and display a `12px` red message directly beneath that input.
- **Sticky Bottom Action Bar (`height: 68px`, `#FFFFFF`, `1px` top border, centered inner `max-width: 680px`)**:
  - Left: `"Save as draft"` (`md` `secondary`, hidden when editing an already-published event; enabled when required fields are blank, disabled on format errors per `US-09`).
  - Right (`10px` gap): `"Preview"` (`md` `outline`, disabled if required fields missing or invalid per `US-15`) + `"Publish"` (`md` `primary`, or `"Save changes"` when editing a published event).

---

### 4.5 Organizer's Planned Events / My Drafts (`US-25`)
- **Container**: Centered `max-width: 720px` single-column page (`padding: 24px 16px`).
- **Page Header**: Left = `"My drafts"` (`--text-h1`); Right = `"+ Create event"` (`md` `primary` button).
- **List**: Vertical stack (`12px` gap) of `EventSummaryRow` cards in draft mode:
  - Top row: `"Draft"` neutral pill + Sport badge (if chosen) + `"Last edited <date>"` muted caption.
  - Title (`16px` semibold, or muted italic `"Untitled draft"` if empty) + planned start time/venue if entered.
  - Bottom/right actions (`8px` gap): `"Continue editing"` (`sm` `outline`) + `"Delete"` (`sm` `danger` ghost — opens `"Are you sure?"` `Modal`).
- **Empty State**: `EmptyState` (`"No drafts yet"`, `"Start planning an event and save your progress anytime."`, `"Create event"` button).

---

### 4.6 My Events List (`US-07`)
- **Container**: Centered `max-width: 720px` single-column page (`padding: 24px 16px`). Visible only to Attendees and Organizers (`US-07`, `US-19`).
- **Page Header**: `"My events"` (`--text-h1`) + muted count subtitle (`"4 upcoming"`).
- **List**: Vertical stack (`12px` gap) of `EventSummaryRow` cards:
  - Ongoing events appear at the top with pulsing `"Ongoing"` amber badge; upcoming events follow chronologically; ended events never appear (`US-07`).
  - Events marked `"I have paid"` display an emerald `"Paid"` badge right on the row (`US-07` AC 3, `US-08`).
  - Cancelled events remain listed with a red `"Cancelled"` badge and a trailing `"Remove from my events"` (`sm` `danger` outline) button (`US-07` AC 4).
  - Clicking any card opens the `EventCard` (`US-11`).
- **Empty State**: `EmptyState` (`"No events in your list"`, `"RSVP to events from the map or list to track them here."`, `"Explore events"` button).

---

### 4.7 In-App Inbox (`US-22`)
- **Container**: Centered `max-width: 720px` single-column feed (`padding: 24px 16px`).
- **Page Header**: `"Inbox"` (`--text-h1`) + unread pill (`"3 unread"`).
- **Message Cards** (`10px` vertical gap, `--radius-md`, `1px` `#E2E8F0` border, `padding: 16px`):
  - **Unread look**: `#EFF6FF` soft blue surface, `3px` solid `#2563EB` left accent border, bold headline, `8px` blue unread dot top-right.
  - **Read look**: `#FFFFFF` surface, regular weight headline.
  - **Card Anatomy by Kind**:
    - *Event Cancelled / Admin Cancelled*: Red icon badge + `"Event cancelled: <Title>"` + optional reason quote box + `"View event"` (`sm` `outline` button opening `EventCard`) + timestamp.
    - *Event Changed / Admin Edited*: Amber/Blue icon badge + `"Event updated: <Title>"` + embedded `DiffChangeList` (`old → new`) + `"View event"` (`sm` `outline` button opening `EventCard`) + timestamp.
    - *Organizer Approved / Rejected*: Emerald check or neutral info icon + clear decision headline + timestamp.
- **Footer & Empty State**: `"Load more"` (`md` `outline`) pagination button at bottom when more pages exist; `EmptyState` (`"Inbox is empty"`, `"Notifications about your events and account will appear here."`).

---

### 4.8 My Account (`US-20`)
- **Container**: Centered single card (`max-width: 520px`, `margin: 24px auto`, `padding: 24px`, `--radius-lg`, `#FFFFFF`, `--shadow-card`).
- **Identity Header**: `56×56px` circular initials avatar (`#EFF6FF` fill, `#2563EB` bold initials) beside `@username` (`20px` bold), email (`14px` `#475569`), and Role `Badge` (`Attendee`, `Organizer`, or `Admin`).
- **Organizer Access Section** (`#F8FAFC` inset card, `padding: 16px`, `--radius-md`; **hidden for Admin** per `US-19`):
  - *Attendee, no active request*: `"Become an organizer"` heading, 1-line explanation (`"Publish your own local sports events on EventMap."`), `"Become an organizer"` (`md` `primary` button).
  - *Attendee, pending*: Amber `AlertBanner` (`"Request pending — an admin is reviewing your organizer request."`, button hidden/disabled `US-20` AC 2).
  - *Attendee, rejected*: Red/muted `AlertBanner` (`"Your previous organizer request was not approved."`) + `"Become an organizer"` (`md` `primary` button) available again (`US-20` AC 4).
  - *Organizer*: Emerald `AlertBanner` (`"Approved Organizer"`) + quick-link buttons (`"Create event"`, `"My drafts"`).
- **Admin Shortcuts Section** (shown **only** to Admin): Quick-link buttons (`"Pending organizer requests"`, `"Audit log"`).
- **Footer**: Full-width `"Log out"` (`md` `outline` button).

---

### 4.9 Login Site & Registration Form (`US-06` AC 7)
- **Shared Auth Layout**: Centered single card (`max-width: 400px`, `width: calc(100% - 32px)`, `padding: 28px`, `--radius-lg`, `#FFFFFF`, `--shadow-card`) on `#F8FAFC` canvas with centered EventMap logo mark above.
- **Login Page (`/login`)**:
  - Heading: `"Welcome back"` (`--text-h2`).
  - Top `AlertBanner` (red) if authentication fails (`401`).
  - `Username` (`TextInput`, `height: 44px`).
  - `Password` (`TextInput`, `height: 44px`, right-aligned `44×44px` show/hide eye button).
  - `"Log in"` (`lg` `primary` button, `height: 48px`, full width).
  - Footer link: `"Don't have an account? Register"`.
- **Registration Page (`/register`)**:
  - Heading: `"Create an account"` (`--text-h2`).
  - `Username`, `Email`, and `Password` (`TextInput`, `height: 44px` each, with inline red validation error slot beneath each field).
  - `"Register"` (`lg` `primary` button, `height: 48px`, full width).
  - Footer link: `"Already have an account? Log in"`.

---

### 4.10 Admin Moderation Views (`US-17`, `US-18`, `US-21`)
- **Organizer Requests (`/admin/requests`)**:
  - Centered `max-width: 720px`; header `"Organizer requests"` + `SegmentedControl` (`Pending` | `Approved` | `Rejected`).
  - Each request card (`padding: 16px`, `--radius-md`, white surface): `@username` (`16px` bold), email, `"Joined <date>"`, `"Requested <date>"`, and right-aligned `md` action buttons (`"Approve"` `primary`/`success` + `"Reject"` `danger` outline).
- **Audit Log (`/admin/audit-log`)**:
  - Centered `max-width: 800px`; header `"Moderation audit log"`.
  - Chronological cards: Action `Badge` (`Event Edited`, `Event Cancelled`, `Organizer Approved`, `Organizer Rejected`), Actor `@username`, Timestamp, clickable Target link (opens `EventCard` if event), optional Reason box (`US-18`), and `DiffChangeList` (`US-17`).
- **Admin Cancel Reason Modal (`US-18`)**:
  - `Modal` (`max-width: 440px`) triggered by `"Cancel event"` when logged in as Admin: required `Reason *` `TextArea` + `"Confirm cancellation"` (`md` `danger` button).

---

## 5. URL Routing & Frontend Folder Structure

### 5.1 URL Routing Table
Nginx serves `index.html` for all non-`/api/` paths ([nginx.conf](../frontend/nginx.conf)), allowing clean client-side routes and shareable event URLs (`US-11`):

| URL Path | Page / Screen Rendered | Allowed Roles | Grounding |
|---|---|---|---|
| `/` | Discovery Shell — **Map View** (default) | All | `US-01`, `US-12`, `US-13` |
| `/list` | Discovery Shell — **List Tab** (shares toolbar & filters) | All | `US-23` |
| `/events/new` | **Event Form** (Create mode) | Organizer | `US-09` |
| `/events/:id` | Standalone **Event Card** (shareable deep link) | All (Drafts: owner only) | `US-11`, `US-14` |
| `/events/:id/edit` | **Event Form** (Edit draft or published event) | Owner / Admin | `US-16`, `US-17`, `US-25` |
| `/my-events` | **My Events** list | Attendee, Organizer | `US-07` |
| `/drafts` | **My Drafts** (Organizer's planned events) | Organizer | `US-25` |
| `/inbox` | **In-App Inbox** | Attendee, Organizer, Admin | `US-22` |
| `/account` | **My Account** | Attendee, Organizer, Admin | `US-20` |
| `/login` | **Login** site | Visitor | `US-06` AC 7 |
| `/register` | **Registration** form | Visitor | `US-06` |
| `/admin/requests` | **Organizer Requests** moderation queue | Admin | `US-21` |
| `/admin/audit-log` | **Audit Log** viewer | Admin | `US-17`, `US-18`, `US-21` |
| `*` | **404 Not Found** (`EmptyState` + `"Go to Map"`) | All | SPA fallback |

*(Note: Clicking an event from `/`, `/list`, `/my-events`, or `/inbox` opens `EventCardModal` over the active screen so map position, zoom, and filters stay preserved per `US-11`; visiting `/events/:id` directly renders `EventDetailPage`.)*

### 5.2 Resulting `frontend/src/` Folder Structure
The URL routes and reusable component hierarchy directly define the folder structure inside `eventapp/frontend/src/`:

```text
frontend/src/
  styles/
    tokens.css               # Design tokens: colors, Google Fonts, spacing, radii, shadows
    global.css               # Base reset, typography defaults, focus rings, Leaflet styles
  api/
    schema.d.ts              # Generated OpenAPI types (existing)
    health.ts                # Existing health check client
    ...                      # Per-resource API modules (added in later phase)
  components/
    ui/                      # Reusable design-system primitives
      Button.tsx
      Badge.tsx
      FormField.tsx          # Label + optional marker + input slot + red inline error
      Inputs.tsx             # TextInput, TextArea, Select, DateTimeInput, Checkbox
      SegmentedControl.tsx
      Modal.tsx
      AlertBanner.tsx
      EmptyState.tsx
    shared/                  # Reusable domain sub-components
      EventSummaryRow.tsx    # Shared card row for List, My Events, My Drafts
      MapCanvas.tsx          # Shared Leaflet map (Discovery mode + Pin-Picker mode)
      DiffChangeList.tsx     # Shared old → new rows for Inbox & Audit Log
      SocialLinksList.tsx
    layout/                  # Navigation shell
      AppShell.tsx           # Desktop top bar + mobile bottom tab bar + main frame
    events/                  # Discovery, Card & Form composites
      EventCard.tsx          # Reusable card body + role-aware footer + Preview mode
      EventCardModal.tsx     # Modal / bottom-sheet wrapper preserving map state
      EventForm.tsx          # Create / Edit / Draft / Preview form
      DiscoveryToolbar.tsx   # Search bar + Map|List toggle + Filters trigger + count
      FilterPanel.tsx        # Sport, Date, Price, Radius filter sheet/popover
      CityPromptModal.tsx    # Location-denied city input modal
  pages/                     # 1:1 mapping with URL routes
    DiscoveryMapPage.tsx     # /
    DiscoveryListPage.tsx    # /list
    EventDetailPage.tsx      # /events/:id
    EventCreatePage.tsx      # /events/new
    EventEditPage.tsx        # /events/:id/edit
    MyEventsPage.tsx         # /my-events
    MyDraftsPage.tsx         # /drafts
    InboxPage.tsx            # /inbox
    AccountPage.tsx          # /account
    LoginPage.tsx            # /login
    RegisterPage.tsx         # /register
    AdminRequestsPage.tsx    # /admin/requests
    AdminAuditLogPage.tsx    # /admin/audit-log
    NotFoundPage.tsx         # *
  App.tsx                    # Top-level route mapping
  main.tsx
```
