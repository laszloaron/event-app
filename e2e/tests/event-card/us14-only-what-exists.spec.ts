import { test, expect, P1, eventIn, Card } from "../../support/kit";

const LINKS = { ticket_url: "https://example.com/tickets", registration_url: "https://example.com/register" };
const PAID = { price_amount: 2500, price_currency: "HUF" };

test("US14-1 a minimal event hides empty sections and buttons", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  const card = new Card(visitor.page);
  await card.open((await org.api.create(eventIn(area))).id);
  await expect(card.going).toBeVisible();
  await expect(card.root.getByRole("heading", { name: "About this event" })).toHaveCount(0);
  await expect(card.root.getByRole("link")).toHaveCount(0); // no social, ticket or registration links
});

test("US14-2 ticket and registration buttons open the external pages", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  const card = new Card(visitor.page);
  await card.open((await org.api.create(eventIn(area, { ...PAID, ...LINKS }))).id);
  for (const [link, url] of [[card.tickets, LINKS.ticket_url], [card.registerLink, LINKS.registration_url]] as const) {
    const popup = visitor.context.waitForEvent("page");
    await link.click();
    const opened = await popup;
    await expect(opened).toHaveURL(url);
    await opened.close();
  }
});

test("US14-2b links stay available after RSVP", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, { ...PAID, ...LINKS }));
  await att.api.rsvp(event.id);
  const card = new Card(att.page);
  await card.open(event.id);
  await expect(card.withdraw).toBeVisible();
  await expect(card.tickets).toBeVisible();
  await expect(card.registerLink).toBeVisible();
});

test("US14-3 a cancelled event has a label and no actions", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, { ...PAID, ...LINKS }));
  await org.api.cancel(event.id);
  const card = new Card(att.page);
  await card.open(event.id);
  await expect(card.tag("Cancelled")).toBeVisible();
  for (const gone of [card.going, card.tickets, card.registerLink]) await expect(gone).toHaveCount(0);
});
