import { test, expect, needsTimeToday, P1, eventIn, clock, fromNow, HOUR, MINUTE, setEventTimes, Discover, Card } from "../../support/kit";

test.beforeEach(needsTimeToday);

test("US23-1 ongoing first, then by start time", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area, { title: "Third", start_at: fromNow(20 * MINUTE) }));
  await org.api.create(eventIn(area, { title: "Second", start_at: fromNow(10 * MINUTE) }));
  const live = await org.api.create(eventIn(area, { title: "First" }));
  setEventTimes(live.id, fromNow(-HOUR), fromNow(HOUR));
  const d = new Discover(visitor.page);
  await d.open("/list");
  await d.expectTitles(["First", "Second", "Third"]);
});

test("US23-2 an entry shows time, venue and price, and opens the card", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  const start_at = fromNow(15 * MINUTE);
  await org.api.create(eventIn(area, { title: "Free meet", start_at, venue_name: "Park" }));
  await org.api.create(eventIn(area, { title: "Paid ball", price_amount: 700, price_currency: "HUF" }));
  const d = new Discover(visitor.page);
  await d.open("/list");
  for (const text of [clock(start_at), "Park", "Free"]) await expect(d.row("Free meet")).toContainText(text);
  await expect(d.row("Paid ball")).toContainText(/700\s?HUF/);
  await d.row("Free meet").click();
  await new Card(d.page).expectTitle("Free meet");
});

test("US23-2b an entry shows the sport", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area, { title: "Morning meet", sport: "running" }));
  const d = new Discover(visitor.page);
  await d.open("/list");
  const row = d.row("Morning meet");
  await expect(row).toBeVisible();
  // ui_design §3.3 shows the sport as an icon, so its name may be a label instead of text.
  await expect(row.getByText("Running").or(row.getByLabel("Running")).or(row.getByTitle("Running")).first()).toBeVisible();
});

test("US23-3 cancelled and ended events are not listed", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area, { title: "Stays" }));
  await org.api.cancel((await org.api.create(eventIn(area, { title: "Cancelled" }))).id);
  setEventTimes((await org.api.create(eventIn(area, { title: "Ended" }))).id, fromNow(-2 * MINUTE), fromNow(-MINUTE));
  const d = new Discover(visitor.page);
  await d.open("/list");
  await d.expectTitles(["Stays"]);
});
