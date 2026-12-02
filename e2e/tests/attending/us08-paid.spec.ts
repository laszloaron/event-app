import { test, expect, P1, eventIn, Card, rowOf, visit } from "../../support/kit";

const PAID = { price_amount: 500, price_currency: "HUF", ticket_url: "https://example.com/tickets" };

test("US08-1 'I have paid' also RSVPs and shows the Paid tag", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const card = new Card(att.page);
  await card.open((await org.api.create(eventIn(area, { title: "Pay Cup", ...PAID }))).id);
  await card.paid.click();
  await card.expectGoing(1);
  await expect(card.paid).toBeChecked();
  await expect(card.withdraw).toBeVisible();
  await expect(card.tag("Paid")).toBeVisible();
  await visit(att.page, "/my-events", "My events");
  await expect(rowOf(att.page, "Pay Cup").getByText("Paid", { exact: true })).toBeVisible();
});

test("US08-2 the tick stays after cancelling and can be removed by hand", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, PAID));
  await att.api.ok("PUT", `/events/${event.id}/paid`);
  const card = new Card(att.page);
  await card.open(event.id);
  await card.withdraw.click();
  await card.confirm.getByRole("button", { name: "Cancel attendance" }).click();
  await card.expectGoing(0);
  await expect(card.paid).toBeChecked();
  await card.paid.click();
  await expect(card.paid).not.toBeChecked();
  await card.open(event.id);
  await expect(card.paid).not.toBeChecked();
  await card.expectGoing(0);
});

test("US08-3 other people don't see my tick", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), payer = await actor("attendee"), other = await actor("attendee");
  const event = await org.api.create(eventIn(area, PAID));
  await payer.api.ok("PUT", `/events/${event.id}/paid`);
  for (const person of [other, org]) {
    const card = new Card(person.page);
    await card.open(event.id);
    await card.expectGoing(1);
    await expect(card.paid).not.toBeChecked();
    await expect(card.tag("Paid")).toHaveCount(0);
  }
});

test("US08-5 'Get tickets' only opens the organizer's page", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, PAID));
  const card = new Card(att.page);
  await card.open(event.id);
  await expect(card.going).toBeVisible();
  const popup = att.context.waitForEvent("page");
  await card.tickets.click();
  await expect(await popup).toHaveURL(PAID.ticket_url);
  expect((await att.api.event(event.id)).viewer).toMatchObject({ is_going: false, has_paid: false });
});
