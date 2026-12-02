import { test, expect, needsTimeToday, P1, BUDAPEST, type Actor, eventIn, unique, Discover } from "../../support/kit";

test.beforeEach(needsTimeToday);
const PROMPT = "Where are you looking for events?";

async function choose(page: Actor["page"], city: string): Promise<void> {
  await page.getByRole("textbox", { name: "City" }).fill(city);
  await page.getByRole("button", { name: "Show events" }).click();
}

test("US04-1 a known city centres the map and distances start there", P1, async ({ actor }) => {
  const org = await actor("organizer"), visitor = await actor("visitor", { at: null });
  const title = unique("City ");
  await org.api.create(eventIn(BUDAPEST, { title: `${title} A` }));
  await org.api.create(eventIn({ lat: BUDAPEST.lat + 0.027, lng: BUDAPEST.lng }, { title: `${title} B` }));
  const d = new Discover(visitor.page);
  await d.page.goto("/");
  await expect(d.page.getByRole("dialog", { name: PROMPT })).toBeVisible();
  await choose(d.page, "Budapest");
  await expect(d.page.getByRole("dialog", { name: PROMPT })).toBeHidden();
  await d.search.fill(title);
  await d.expectCount(2);
  const map = (await d.page.locator(".leaflet-container").boundingBox())!;
  const pin = (await d.marker(`${title} A`).boundingBox())!;
  expect(Math.abs(pin.x - (map.x + map.width / 2)), "sideways distance from the map centre").toBeLessThan(60);
  expect(Math.abs(pin.y - (map.y + map.height / 2)), "up/down distance from the map centre").toBeLessThan(60);
  await d.show("List");
  await expect(d.row(`${title} A`)).toContainText("0.0 km");
  await expect(d.row(`${title} B`)).toContainText("3.0 km");
});

test("US04-2 an unknown city shows an error and leaves the map unchanged", P1, async ({ actor }) => {
  const org = await actor("organizer"), visitor = await actor("visitor", { at: null });
  const title = unique("Stay ");
  await org.api.create(eventIn(BUDAPEST, { title }));
  const d = new Discover(visitor.page);
  await d.page.goto("/");
  await choose(d.page, "Atlantisville");
  await expect(d.page.getByText("City not found")).toBeVisible();
  await choose(d.page, "Budapest");
  await expect(d.page.getByRole("dialog", { name: PROMPT })).toBeHidden();
  await d.search.fill(title);
  await d.expectCount(1);
  await expect(d.marker(title)).toHaveCount(1);
  const before = await d.marker(title).boundingBox();
  await d.page.getByRole("button", { name: "Budapest" }).click();
  await choose(d.page, "Atlantisville");
  await expect(d.page.getByText("City not found")).toBeVisible();
  expect(await d.marker(title).boundingBox()).toEqual(before);
});
