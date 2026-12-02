import { test, expect, P1, eventIn, expectNotFound, rowOf, tabs, visit } from "../../support/kit";

test("US07-2 a cancelled event stays until it is removed", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, { title: "Off Cup" }));
  await att.api.rsvp(event.id);
  await org.api.cancel(event.id);
  await visit(att.page, "/my-events", "My events");
  const row = rowOf(att.page, "Off Cup");
  await expect(row).toContainText("Cancelled");
  await row.getByRole("button", { name: "Remove from my events" }).click();
  await expect(row).toHaveCount(0);
  await visit(att.page, "/my-events", "My events");
  await expect(row).toHaveCount(0);
});

test("US07-4 visitors and admins have no My events", P1, async ({ actor }) => {
  const visitor = await actor("visitor"), admin = await actor("admin");
  for (const { page } of [visitor, admin]) {
    await page.goto("/");
    await expect(tabs(page).first()).toBeVisible();
    await expect(tabs(page).filter({ hasText: "My events" })).toHaveCount(0);
  }
  await visitor.page.goto("/my-events");
  await expect(visitor.page).toHaveURL(/\/login\?next=/);
  await admin.page.goto("/my-events");
  await expectNotFound(admin.page);
  for (const { api } of [visitor, admin]) await api.refused("GET", "/me/events");
});
