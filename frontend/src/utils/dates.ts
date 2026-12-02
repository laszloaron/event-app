/** Venue-timezone date formatting and filter bound helpers (frontend/AGENTS.md, architecture.md §3). */

/** Format an ISO UTC timestamp in the event's venue timezone. */
export function formatEventTime(isoString: string | null | undefined, timeZone = "Europe/Budapest"): string {
  if (!isoString) return "Time TBD";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Time TBD";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timeZone || "Europe/Budapest",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/** Get YYYY-MM-DD parts in a target IANA timezone. */
function getZonedDateParts(date: Date, timeZone: string): { year: number; month: number; day: number; weekday: number } {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  });
  const parts = fmt.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  const weekdayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    weekday: weekdayMap[map.weekday] ?? 0,
  };
}

/** Convert a wall-clock YYYY-MM-DDTHH:mm string in `timeZone` to a UTC ISO string. */
export function zonedWallTimeToUtcIso(wallDateTime: string, timeZone = "Europe/Budapest"): string {
  // Parse YYYY-MM-DDTHH:mm
  const [datePart, timePart = "00:00"] = wallDateTime.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  const [hh, mm] = timePart.split(":").map(Number);

  // Initial UTC guess
  const utcGuess = Date.UTC(y, m - 1, d, hh, mm, 0, 0);
  const tzDate = new Date(utcGuess);
  // Measure what wall clock time `utcGuess` represents in `timeZone`
  const zonedStr = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(tzDate);

  // Format is "YYYY-MM-DD, HH:MM:SS"
  const match = zonedStr.match(/(\d{4})-(\d{2})-(\d{2}),?\s+(\d{2}):(\d{2}):(\d{2})/);
  if (!match) return new Date(utcGuess).toISOString();
  const actualInTz = Date.UTC(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]) % 24,
    Number(match[5]),
    Number(match[6]),
  );
  const offsetMs = actualInTz - utcGuess;
  return new Date(utcGuess - offsetMs).toISOString();
}

/** Convert a UTC ISO timestamp to `YYYY-MM-DDTHH:mm` in `timeZone` for `<input type="datetime-local">`. */
export function utcIsoToZonedInput(isoString: string | null | undefined, timeZone = "Europe/Budapest"): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  const hour = map.hour === "24" ? "00" : map.hour;
  return `${map.year}-${map.month}-${map.day}T${hour}:${map.minute}`;
}

function addDaysYmd(year: number, month: number, day: number, delta: number): string {
  const d = new Date(Date.UTC(year, month - 1, day + delta));
  const yy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/** Compute ISO date_from / date_to bounds in the city/venue timezone (US-01, US-02). */
export function computeDateBounds(
  preset: "today" | "weekend" | "all" | "custom",
  customFrom: string,
  customTo: string,
  timeZone = "Europe/Budapest",
): { date_from: string | null; date_to: string | null } {
  if (preset === "all") {
    return { date_from: null, date_to: null };
  }

  const now = new Date();
  const today = getZonedDateParts(now, timeZone);

  if (preset === "today") {
    const dayStr = addDaysYmd(today.year, today.month, today.day, 0);
    const nextStr = addDaysYmd(today.year, today.month, today.day, 1);
    return {
      date_from: zonedWallTimeToUtcIso(`${dayStr}T00:00`, timeZone),
      date_to: zonedWallTimeToUtcIso(`${nextStr}T00:00`, timeZone),
    };
  }

  if (preset === "weekend") {
    // Saturday..Sunday of the current/upcoming weekend
    const daysToSat = today.weekday === 0 ? -1 : 6 - today.weekday;
    const startDelta = today.weekday === 6 || today.weekday === 0 ? 0 : daysToSat;
    const endDelta = today.weekday === 0 ? 1 : 7 - today.weekday + 1;
    const startStr = addDaysYmd(today.year, today.month, today.day, startDelta);
    const endStr = addDaysYmd(today.year, today.month, today.day, endDelta);
    return {
      date_from: zonedWallTimeToUtcIso(`${startStr}T00:00`, timeZone),
      date_to: zonedWallTimeToUtcIso(`${endStr}T00:00`, timeZone),
    };
  }

  // Custom date range
  return {
    date_from: customFrom ? zonedWallTimeToUtcIso(`${customFrom}T00:00`, timeZone) : null,
    date_to: customTo ? zonedWallTimeToUtcIso(`${addDaysFromStr(customTo, 1)}T00:00`, timeZone) : null,
  };
}

function addDaysFromStr(ymd: string, delta: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return addDaysYmd(y, m, d, delta);
}
