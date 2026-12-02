import { test as base, expect, type BrowserContext, type Page } from "@playwright/test";
import { Api, unique, type Area } from "./api";
import { ADMIN } from "./stack";
import { minutesLeftToday } from "./dates";

export const BUDAPEST: Area = { lat: 47.4979, lng: 19.0402 };
export type Role = "visitor" | "attendee" | "organizer" | "admin";
export interface Actor { page: Page; api: Api; context: BrowserContext; username: string; password: string }
interface ActorOptions { at?: Area | null; timezoneId?: string }

const TILE = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
let areas = 0;

/** A spot over 100 km from every other test's spot, so counts are exact. 200 per worker: more than the whole suite needs. */
function nextArea(worker: number): Area {
  const index = worker * 200 + areas++;
  return { lat: -40 + (index % 80), lng: -175 + (Math.floor(index / 80) % 230) * 1.5 };
}

export const test = base.extend<{ area: Area; actor: (role: Role, options?: ActorOptions) => Promise<Actor> }>({
  area: async ({}, use, info) => { await use(nextArea(info.workerIndex)); },

  /** Makes a person with an own browser. `at: null` means location permission is denied. */
  actor: async ({ browser, area }, use) => {
    const open: BrowserContext[] = [];
    await use(async (role, options = {}) => {
      const at = options.at === undefined ? area : options.at;
      const context = await browser.newContext({
        ...(options.timezoneId ? { timezoneId: options.timezoneId } : {}),
        ...(at ? { geolocation: { latitude: at.lat, longitude: at.lng }, permissions: ["geolocation"] } : { permissions: [] }),
      });
      open.push(context);
      await context.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ contentType: "image/png", body: TILE }));
      await context.route(/example\.(com|org)/, (r) => r.fulfill({ contentType: "text/html", body: "external page" }));
      const api = new Api(context.request);
      // The e2e admin exists only in the test database. If it can't log in, another app is running: stop before writing anything.
      const check = await browser.newContext();
      open.push(check);
      const known = await new Api(check.request).send("POST", "/auth/login", ADMIN);
      if (known.status !== 200) throw new Error("The test stack is not the app on port 80. Nothing was written. See e2e/AGENTS.md.");
      let username = "", password = "";
      if (role === "admin") {
        ({ username, password } = ADMIN);
        await api.login(username, password);
      } else if (role !== "visitor") {
        username = unique("u"); password = "Strong-pass-987!";
        await api.register(username, password);
        if (role === "organizer") {
          await api.ok("POST", "/me/organizer-request");
          const adminContext = await browser.newContext();
          open.push(adminContext);
          const admin = new Api(adminContext.request);
          await admin.login(ADMIN.username, ADMIN.password);
          const pending = await admin.ok<any[]>("GET", "/admin/organizer-requests?status=pending");
          await admin.ok("POST", `/admin/organizer-requests/${pending.find((r) => r.user.username === username).id}/approve`);
        }
      }
      return { page: await context.newPage(), api, context, username, password };
    });
    for (const context of open) await context.close();
  },
});
export { expect };

/** Skip near midnight: a "later today" event can't be made then. */
export const needsTimeToday = (): void => test.skip(minutesLeftToday() < 30, "Too close to midnight for an event later today");

/** Test tags: @p1 marks the main tests of the test plan; @desktop also runs on the desktop profile. */
export const P1 = { tag: "@p1" };
export const P1D = { tag: ["@p1", "@desktop"] };
