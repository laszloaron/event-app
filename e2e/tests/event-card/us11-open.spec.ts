import { test, expect, needsTimeToday, P1, P1D, eventIn, Discover, Card, rowOf, visit } from "../../support/kit";

test.beforeEach(needsTimeToday);

test("US11-1 the card is the same from map, list, My events, inbox and link", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, { title: "Same Cup" }));
  await att.api.rsvp(event.id);
  await org.api.patch(event.id, { description: "Same new text" }); // makes an inbox message
  const { page } = att, card = new Card(page), d = new Discover(page);
  const seen: Record<string, string> = {};
  const read = async (from: string): Promise<void> => {
    await card.expectTitle("Same Cup");
    await expect(card.withdraw).toBeVisible();
    seen[from] = await card.root.innerText();
  };
  await d.open();
  await d.openMarker("Same Cup");
  await read("map");
  await d.open("/list");
  await d.row("Same Cup").click();
  await read("list");
  await visit(page, "/my-events", "My events");
  await rowOf(page, "Same Cup").click();
  await read("my events");
  await visit(page, "/inbox", "Inbox");
  await rowOf(page, "Same Cup").click();
  await page.getByRole("button", { name: "Open event" }).click();
  await read("inbox");
  await card.open(event.id);
  await read("link");
  for (const from of Object.keys(seen)) expect(seen[from], from).toBe(seen.link);
});

test("US11-2 closing keeps map position, zoom and filters", P1D, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area, { title: "Centre" }));
  await org.api.create(eventIn({ lat: area.lat + 0.03, lng: area.lng }, { title: "North" }));
  const d = new Discover(visitor.page), card = new Card(visitor.page);
  await d.open("/?sport=football");
  await expect(d.pins).toHaveCount(2);
  const places = async (): Promise<unknown> => [await d.marker("Centre").boundingBox(), await d.marker("North").boundingBox()];
  /** Wait until the map stops moving and return the marker positions. */
  const settled = async (): Promise<unknown> => {
    let last: unknown;
    await expect(async () => {
      const now = await places(), same = JSON.stringify(now) === JSON.stringify(last);
      last = now;
      expect(same).toBe(true);
    }).toPass({ intervals: [400], timeout: 10_000 });
    return last;
  };
  const start = await settled();
  const map = (await d.page.locator(".leaflet-container").boundingBox())!;
  const x = map.x + map.width / 2, y = map.y + map.height / 2;
  await d.page.mouse.move(x - 60, y + 60);
  await d.page.mouse.wheel(0, -100);
  await settled();
  await d.page.mouse.down();
  await d.page.mouse.move(x - 40, y + 90, { steps: 5 });
  await d.page.mouse.up();
  const before = await settled();
  expect(before, "the test must really move the map").not.toEqual(start);
  for (const leave of [() => card.close(), () => d.page.goBack()]) {
    await d.openMarker("Centre");
    await card.expectTitle("Centre");
    await leave();
    await expect(card.root).toBeHidden();
    await expect(d.page).toHaveURL(/\/\?sport=football$/);
    expect(await settled()).toEqual(before);
  }
});

test("US11-4 attendee count always, capacity only if set", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const open = await org.api.create(eventIn(area)), limited = await org.api.create(eventIn(area, { capacity: 30 }));
  await att.api.rsvp(limited.id);
  const card = new Card(att.page);
  await card.open(open.id);
  await card.expectGoing(0);
  await expect(card.root).not.toContainText("spot");
  await card.open(limited.id);
  await card.expectGoing(1);
  await expect(card.root).toContainText("30 spots");
});

test("US11-5 a cancelled event's link shows the card", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  const event = await org.api.create(eventIn(area, { title: "Gone Cup" }));
  await org.api.cancel(event.id);
  const card = new Card(visitor.page);
  await card.open(event.id);
  await card.expectTitle("Gone Cup");
  await expect(card.tag("Cancelled")).toBeVisible();
});
