import { test, expect, needsTimeToday, P1, eventIn, unique, MINUTE, Discover, Card, rowOf, visit } from "../../support/kit";

test.beforeEach(needsTimeToday);

test("US18-1 a reason is required", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), admin = await actor("admin");
  const event = await org.api.create(eventIn(area));
  const card = new Card(admin.page);
  await card.open(event.id);
  await card.cancelEvent.click();
  const button = card.confirm.getByRole("button", { name: "Cancel event" });
  await expect(button).toBeDisabled();
  await card.confirm.getByRole("textbox", { name: /Reason/ }).fill("Fake event");
  await expect(button).toBeEnabled();
  await admin.api.refused("POST", `/events/${event.id}/cancel`, { reason: "" });
  expect((await org.api.event(event.id)).status).toBe("published");
});

test("US18-2 the event is cancelled, everyone is told and it is logged", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee"), admin = await actor("admin"), visitor = await actor("visitor");
  const event = await org.api.create(eventIn(area, { title: "Fake Cup" })), reason = unique("Not real ");
  await att.api.rsvp(event.id);
  const before = Date.now();
  const card = new Card(admin.page);
  await card.open(event.id);
  await card.cancelEvent.click();
  await card.confirm.getByRole("textbox", { name: /Reason/ }).fill(reason);
  await card.confirm.getByRole("button", { name: "Cancel event" }).click();
  await expect(card.tag("Cancelled")).toBeVisible();
  const d = new Discover(visitor.page), seen = new Card(visitor.page);
  for (const path of ["/", "/list", "/?q=Fake"]) {
    await d.open(path);
    await d.expectCount(0);
  }
  await seen.open(event.id);
  await expect(seen.tag("Cancelled")).toBeVisible();
  await visit(att.page, "/inbox", "Inbox");
  await expect(rowOf(att.page, "Fake Cup was cancelled")).toBeVisible();
  await visit(att.page, "/my-events", "My events");
  await expect(rowOf(att.page, "Fake Cup")).toContainText("Cancelled");
  await visit(org.page, "/inbox", "Inbox");
  await rowOf(org.page, "admin cancelled your event").click();
  await expect(org.page.getByText(reason)).toBeVisible();
  const log = await admin.api.ok<any[]>("GET", "/admin/audit-log");
  const entry = log.find((e) => e.action === "event_cancel" && e.target_id === event.id);
  expect(entry).toMatchObject({ actor_username: admin.username, reason });
  expect(Math.abs(Date.parse(entry.created_at) - before)).toBeLessThan(MINUTE);
});
