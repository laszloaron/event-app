import { test, expect, needsTimeToday, P1, eventIn, Discover, Card } from "../../support/kit";

test.beforeEach(needsTimeToday);
const LONG = "A very long event title that can never fit on a marker";

test("US12-1 a marker shows only the name and icons", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area, { title: "Small Cup", price_amount: 777, price_currency: "HUF" }));
  const d = new Discover(visitor.page);
  await d.open();
  await expect(d.marker("Small Cup")).toHaveText("Small Cup");
  await expect(d.marker("Small Cup").locator("svg").last()).toBeVisible();
});

test("US12-2 a long name is shortened; name and icon open the card", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area, { title: LONG }));
  const d = new Discover(visitor.page), card = new Card(visitor.page);
  await d.open();
  await expect(d.marker(LONG)).toHaveText(/^A very long.*…$/);
  await d.openMarker(LONG);
  await card.expectTitle(LONG);
  await card.close();
  await d.marker(LONG).locator("svg").last().click();
  await card.expectTitle(LONG);
});
