import { test, expect, P1, eventIn, Card, tabs, visit } from "../../support/kit";

const PAID = { price_amount: 500, price_currency: "HUF", ticket_url: "https://example.com/t", registration_url: "https://example.com/r" };

test("US19-1 admins don't see attendee or organizer features", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), { page } = await actor("admin");
  const card = new Card(page);
  await card.open((await org.api.create(eventIn(area, PAID))).id);
  await expect(card.edit).toBeVisible();
  await expect(card.going).toHaveCount(0);
  await expect(card.paid).toHaveCount(0);
  await visit(page, "/account", "Account");
  for (const name of ["My events", "Inbox"]) await expect(tabs(page).filter({ hasText: name })).toHaveCount(0);
  for (const name of ["Create event", "Become an organizer"]) await expect(page.getByRole("button", { name })).toHaveCount(0);
});

test("US19-2 direct requests from an admin are refused", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), { api } = await actor("admin");
  const event = await org.api.create(eventIn(area, PAID)), path = `/events/${event.id}`;
  expect((await api.refused("POST", `${path}/rsvp`)).status).toBe(403);
  expect((await api.refused("PUT", `${path}/paid`)).status).toBe(403);
  expect((await api.refused("POST", "/events", { ...eventIn(area), action: "publish" })).status).toBe(403);
  expect((await api.refused("POST", "/me/organizer-request")).status).toBe(403);
  expect((await org.api.event(event.id)).attendee_count).toBe(0);
});
