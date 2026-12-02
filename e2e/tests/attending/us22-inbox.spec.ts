import { test, expect, P1, eventIn, rowOf, tabs, visit } from "../../support/kit";

test("US22-1 messages for changed, cancelled, approved and rejected", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee"), admin = await actor("admin");
  const event = await org.api.create(eventIn(area, { title: "News Cup", venue_name: "Old Hall" }));
  await att.api.rsvp(event.id);
  await org.api.patch(event.id, { venue_name: "New Hall" });
  await org.api.cancel(event.id);
  await att.api.ok("POST", "/me/organizer-request");
  const pending = await admin.api.ok<any[]>("GET", "/admin/organizer-requests?status=pending");
  const mine = pending.find((r) => r.user.username === att.username);
  await admin.api.ok("POST", `/admin/organizer-requests/${mine.id}/reject`);
  const { page } = att;
  await visit(page, "/inbox", "Inbox");
  await expect(rowOf(page, "request was rejected")).toBeVisible();
  await expect(rowOf(page, "News Cup was cancelled")).toBeVisible();
  await rowOf(page, "News Cup was changed").click();
  await expect(page.getByRole("deletion")).toHaveText("Old Hall");
  await expect(page.getByRole("definition")).toContainText("New Hall");
  await visit(org.page, "/inbox", "Inbox");
  await expect(rowOf(org.page, "request was approved")).toBeVisible();
});

test("US22-2 the unread counter rises and opening a message lowers it", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, { title: "Count Cup" }));
  await att.api.rsvp(event.id);
  const { page } = att, inbox = tabs(page).filter({ hasText: "Inbox" });
  await page.goto("/");
  await expect(inbox).not.toContainText(/\d/);
  await org.api.patch(event.id, { venue_name: "Hall 2" });
  await org.api.patch(event.id, { venue_name: "Hall 3" });
  await visit(page, "/inbox", "Inbox");
  await expect(inbox).toContainText("2");
  await rowOf(page, "Count Cup").first().click();
  await expect(inbox).toContainText("1");
  await page.reload();
  await expect(inbox).toContainText("1");
  await expect(page.getByRole("main").getByRole("button", { name: /^Unread/ })).toHaveCount(1);
});
