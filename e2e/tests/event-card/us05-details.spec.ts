import { test, expect, P1, BUDAPEST, eventIn, dayAt, Card } from "../../support/kit";

test("US05-1 a full event shows every field", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  const event = await org.api.create(eventIn(area, {
    title: "Full Cup", start_at: dayAt(3, 14), end_at: dayAt(3, 16), price_amount: 2500, price_currency: "HUF",
    description: "Bring water", sport_explainer: "Kick the ball", venue_name: "Grand Hall", venue_address: "9 Main Street",
    social_links: [{ label: "Facebook", url: "https://example.com/fb" }],
  }));
  const card = new Card(visitor.page);
  await card.open(event.id);
  await card.expectTitle("Full Cup");
  for (const text of ["Football", "14:00–16:00", "Grand Hall", "9 Main Street", "Bring water", "Kick the ball"])
    await expect(card.root).toContainText(text);
  await expect(card.root).toContainText(/2\s?500\s?HUF/);
  await expect(card.root.getByRole("link", { name: "Facebook" })).toHaveAttribute("href", "https://example.com/fb");
});

test("US05-2 no explainer shows 'No description yet'", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  const card = new Card(visitor.page);
  await card.open((await org.api.create(eventIn(area, { description: "Has a description" }))).id);
  await expect(card.root).toContainText("No description yet");
  await expect(card.root).toContainText("Free");
});

test("US05-3 times are in the venue's time zone", P1, async ({ actor }) => {
  const org = await actor("organizer"), visitor = await actor("visitor", { timezoneId: "America/New_York" });
  const card = new Card(visitor.page);
  await card.open((await org.api.create(eventIn(BUDAPEST, { start_at: dayAt(3, 14), end_at: dayAt(3, 16) }))).id);
  await expect(card.root).toContainText("14:00–16:00");
});
