import { test, expect, needsTimeToday, P1, P1D, eventIn, type EventInput, dayAt, daysToSaturday, thisWeekend, Discover } from "../../support/kit";

test.beforeEach(needsTimeToday);
const paid = (price_amount: number): EventInput => ({ price_amount, price_currency: "HUF" });

test("US02-1 only events matching sport, price and date together are shown", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  const match = { sport: "pentathlon", start_at: thisWeekend() };
  await org.api.create(eventIn(area, { ...match, title: "Match" }));
  await org.api.create(eventIn(area, { ...match, title: "Other sport", sport: "fencing" }));
  await org.api.create(eventIn(area, { ...match, title: "Not free", ...paid(100) }));
  await org.api.create(eventIn(area, { ...match, title: "Other date", start_at: dayAt(daysToSaturday() + 3, 12) }));
  const d = new Discover(visitor.page);
  await d.open();
  await d.filter(async (s) => {
    await s.getByRole("button", { name: "Modern pentathlon" }).click();
    await s.getByRole("button", { name: "Free" }).click();
    await s.getByRole("button", { name: "This weekend" }).click();
  });
  await d.expectCount(1);
  await expect(d.pins).toHaveCount(1);
  await d.show("List");
  await d.expectTitles(["Match"]);
});

test("US02-2 result count equals markers and list entries", P1D, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  for (const offset of [0, 0, 0.03, -0.03]) await org.api.create(eventIn({ lat: area.lat + offset, lng: area.lng }));
  const d = new Discover(visitor.page);
  await d.open();
  await d.expectCount(4);
  await expect.poll(() => d.eventsOnMap()).toBe(4);
  await d.open("/list");
  await d.expectCount(4);
  await expect(d.rows).toHaveCount(4);
});

test("US02-3 filters stay when switching between map and list", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area, { title: "Fence", sport: "fencing" }));
  await org.api.create(eventIn(area, { title: "Foot" }));
  const d = new Discover(visitor.page);
  await d.open("/?sport=fencing");
  await d.expectCount(1);
  await d.show("List");
  await expect(d.page).toHaveURL(/\/list\?sport=fencing$/);
  await d.expectTitles(["Fence"]);
  await d.show("Map");
  await expect(d.page).toHaveURL(/\/\?sport=fencing$/);
  await d.expectCount(1);
});

test("US02-4 clearing filters brings back the default view", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area, { title: "Near" }));
  await org.api.create(eventIn({ lat: area.lat + 0.135, lng: area.lng }, { title: "15 km", sport: "fencing" }));
  const d = new Discover(visitor.page);
  await d.open("/?sport=fencing&radius=20");
  await expect(d.marker("15 km")).toHaveCount(1);
  await d.page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(d.page).toHaveURL(/localhost\/$/);
  await d.expectCount(1);
  await expect(d.marker("Near")).toHaveCount(1);
  await expect(d.page.getByRole("button", { name: "10 km", exact: true })).toBeVisible();
});
