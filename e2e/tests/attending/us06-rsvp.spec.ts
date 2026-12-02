import { test, expect, P1, P1D, eventIn, Card, logIn, rowOf, visit } from "../../support/kit";

test("US06-1 'I'm going' raises the count and adds the event to My events", P1D, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, { title: "Join Cup" }));
  const card = new Card(att.page);
  await card.open(event.id);
  await card.expectGoing(0);
  await card.going.click();
  await card.expectGoing(1);
  await expect(card.withdraw).toBeVisible();
  await expect(card.going).toHaveCount(0);
  await visit(att.page, "/my-events", "My events");
  await expect(rowOf(att.page, "Join Cup")).toBeVisible();
});

test("US06-2 RSVP works on a paid event", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const card = new Card(att.page);
  await card.open((await org.api.create(eventIn(area, { price_amount: 500, price_currency: "HUF" }))).id);
  await card.going.click();
  await card.expectGoing(1);
  await expect(card.withdraw).toBeVisible();
});

test("US06-3 a second RSVP is refused", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area));
  await att.api.rsvp(event.id);
  expect((await att.api.refused("POST", `/events/${event.id}/rsvp`)).status).toBe(409);
  expect((await att.api.event(event.id)).attendee_count).toBe(1);
});

test("US06-4 a full event can't be joined", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), first = await actor("attendee"), late = await actor("attendee");
  const event = await org.api.create(eventIn(area, { capacity: 1 }));
  await first.api.rsvp(event.id);
  const card = new Card(late.page);
  await card.open(event.id);
  await expect(card.root).toContainText("Event is full");
  for (const button of await card.root.getByRole("button", { name: /I'm going|Event is full/ }).all())
    await expect(button).toBeDisabled();
});

test("US06-5 an event that fills up while the card is open refuses the RSVP", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), first = await actor("attendee"), late = await actor("attendee");
  const event = await org.api.create(eventIn(area, { capacity: 1 }));
  const card = new Card(late.page);
  await card.open(event.id);
  await first.api.rsvp(event.id);
  await card.going.click();
  await expect(late.page.getByText("Event is full").first()).toBeVisible();
  await expect(card.withdraw).toHaveCount(0);
  expect((await org.api.event(event.id)).attendee_count).toBe(1);
});

test("US06-6 a visitor logs in and returns to the card", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), person = await actor("attendee"), visitor = await actor("visitor");
  const event = await org.api.create(eventIn(area, { title: "Login Cup" }));
  const card = new Card(visitor.page);
  await card.open(event.id);
  await card.going.click();
  await expect(visitor.page).toHaveURL(/\/login\?next=/);
  await logIn(visitor.page, person.username, person.password);
  await expect(visitor.page).toHaveURL(new RegExp(`/events/${event.id}$`));
  await card.expectTitle("Login Cup");
});

test("US06-7 cancelling attendance after confirming", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, { title: "Leave Cup" }));
  await att.api.rsvp(event.id);
  const card = new Card(att.page);
  await card.open(event.id);
  await card.withdraw.click();
  await expect(card.confirm).toContainText("Are you sure?");
  await card.confirm.getByRole("button", { name: "Cancel attendance" }).click();
  await card.expectGoing(0);
  await expect(card.going).toBeVisible();
  await visit(att.page, "/my-events", "My events");
  await expect(rowOf(att.page, "Leave Cup")).toHaveCount(0);
});

test("US06-8 dismissing the dialog changes nothing", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, { title: "Keep Cup" }));
  await att.api.rsvp(event.id);
  const card = new Card(att.page);
  await card.open(event.id);
  await card.withdraw.click();
  await card.confirm.getByRole("button", { name: "Keep" }).click();
  await expect(card.confirm).toBeHidden();
  await card.expectGoing(1);
  await expect(card.withdraw).toBeVisible();
  await visit(att.page, "/my-events", "My events");
  await expect(rowOf(att.page, "Keep Cup")).toBeVisible();
});
