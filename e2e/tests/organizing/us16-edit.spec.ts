import { test, expect, P1, eventIn, dayAt, fromNow, HOUR, inputValue, setEventTimes, Card, EventForm, rowOf, visit } from "../../support/kit";

test("US16-1 edits show on the card, RSVPs stay and attendees are told", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, { title: "Edit Cup", start_at: dayAt(3, 14), end_at: dayAt(3, 16), venue_name: "Old Hall" }));
  await att.api.rsvp(event.id);
  const card = new Card(org.page), form = new EventForm(org.page);
  await card.open(event.id);
  await card.edit.click();
  await expect(form.field("Title")).toHaveValue("Edit Cup");
  await form.fill("Title", "Edited Cup");
  await form.fill("Start", inputValue(dayAt(3, 15)));
  await form.fill("End", inputValue(dayAt(3, 18)));
  await form.fill("Venue name", "New Hall");
  await form.save.click();
  const seen = new Card(att.page);
  await expect(async () => {
    await seen.open(event.id);
    await expect(seen.root).toContainText("15:00–18:00", { timeout: 2000 });
  }).toPass({ timeout: 60_000 });
  await seen.expectTitle("Edited Cup");
  await expect(seen.root).toContainText("New Hall");
  await seen.expectGoing(1);
  await expect(seen.withdraw).toBeVisible();
  await visit(att.page, "/inbox", "Inbox");
  await rowOf(att.page, "was changed").click();
  const changes = att.page.getByRole("definition");
  await expect(changes).toHaveCount(4);
  for (const change of [/Edit Cup.*Edited Cup/s, /14:00.*15:00/s, /16:00.*18:00/s, /Old Hall.*New Hall/s])
    await expect(changes.filter({ hasText: change })).toHaveCount(1);
});

test("US16-2 others can't edit the event", P1, async ({ actor, area }) => {
  const org = await actor("organizer");
  const event = await org.api.create(eventIn(area, { title: "Mine" }));
  for (const role of ["visitor", "attendee", "organizer"] as const) {
    const { page, api } = await actor(role);
    const card = new Card(page);
    await card.open(event.id);
    await expect(card.going).toBeVisible();
    await expect(card.edit).toHaveCount(0);
    await api.refused("PATCH", `/events/${event.id}`, { title: "Stolen" });
  }
  expect((await org.api.event(event.id)).title).toBe("Mine");
});

test("US16-3 capacity can't go below the number of RSVPs", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), a = await actor("attendee"), b = await actor("attendee");
  const event = await org.api.create(eventIn(area, { capacity: 5 }));
  await a.api.rsvp(event.id);
  await b.api.rsvp(event.id);
  const form = new EventForm(org.page);
  await form.open(event.id);
  await form.fill("Capacity", "1");
  await form.blur();
  if (await form.save.isEnabled()) await form.save.click();
  await expect(form.field("Capacity")).toHaveAttribute("aria-invalid", "true");
  expect((await org.api.refused("PATCH", `/events/${event.id}`, { capacity: 1 })).body.field).toBe("capacity");
  expect((await org.api.event(event.id)).capacity).toBe(5);
});

for (const state of ["cancelled", "ended"] as const) {
  test(`US16-4 a ${state} event can't be edited`, P1, async ({ actor, area }) => {
    const org = await actor("organizer");
    const event = await org.api.create(eventIn(area, { title: "Closed Cup" }));
    if (state === "cancelled") await org.api.cancel(event.id);
    else setEventTimes(event.id, fromNow(-2 * HOUR), fromNow(-HOUR));
    const card = new Card(org.page);
    await card.open(event.id);
    await expect(card.edit).toHaveCount(0);
    await org.page.goto(`/events/${event.id}/edit`);
    await expect(org.page).toHaveURL(new RegExp(`/events/${event.id}$`));
    await card.expectTitle("Closed Cup");
    await org.api.refused("PATCH", `/events/${event.id}`, { title: "Changed" });
    expect((await org.api.event(event.id)).title).toBe("Closed Cup");
  });
}
