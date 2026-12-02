import { test, expect, needsTimeToday, P1, eventIn, Discover, Card, rowOf, visit } from "../../support/kit";

test.beforeEach(needsTimeToday);

test("US10-1 a cancelled event leaves map, list and search; attendees are told", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee"), visitor = await actor("visitor");
  const event = await org.api.create(eventIn(area, { title: "Stop Cup" }));
  await att.api.rsvp(event.id);
  const d = new Discover(visitor.page);
  await d.open();
  await d.expectCount(1);
  const card = new Card(org.page);
  await card.open(event.id);
  await card.cancelEvent.click();
  await expect(card.confirm).toContainText("Are you sure?");
  await card.confirm.getByRole("button", { name: "Cancel event" }).click();
  await expect(card.tag("Cancelled")).toBeVisible();
  for (const path of ["/", "/list", "/?q=Stop"]) {
    await d.open(path);
    await d.expectCount(0);
  }
  const seen = new Card(visitor.page);
  await seen.open(event.id);
  await expect(seen.tag("Cancelled")).toBeVisible();
  await visit(att.page, "/inbox", "Inbox");
  await expect(rowOf(att.page, "Stop Cup was cancelled")).toBeVisible();
  await visit(att.page, "/my-events", "My events");
  await expect(rowOf(att.page, "Stop Cup")).toContainText("Cancelled");
});

test("US10-3 another organizer can't cancel it", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), other = await actor("organizer");
  const event = await org.api.create(eventIn(area));
  const card = new Card(other.page);
  await card.open(event.id);
  await expect(card.going).toBeVisible();
  await expect(card.cancelEvent).toHaveCount(0);
  await other.api.refused("POST", `/events/${event.id}/cancel`, { reason: "x" });
  expect((await org.api.event(event.id)).status).toBe("published");
});
