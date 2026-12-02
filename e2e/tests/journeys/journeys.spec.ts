import { test, expect, needsTimeToday, P1, P1D, BUDAPEST, eventIn, unique, Discover, Card, EventForm, logIn, rowOf, signUp, tabs, visit } from "../../support/kit";

test.beforeEach(needsTimeToday);

test("J-1 from sign-up to a published event that a visitor finds", P1D, async ({ actor }) => {
  const person = await actor("visitor", { at: BUDAPEST }), admin = await actor("admin"), visitor = await actor("visitor", { at: BUDAPEST });
  const username = unique("jo"), title = unique("Journey "), { page } = person;
  await page.goto("/register");
  await signUp(page, username);
  await tabs(page).filter({ hasText: "Account" }).click();
  await page.getByRole("button", { name: "Become an organizer" }).click();
  await expect(page.getByText("Pending", { exact: true })).toBeVisible();
  await visit(admin.page, "/admin/requests", "Moderation");
  const request = admin.page.getByRole("article").filter({ hasText: username });
  await request.getByRole("button", { name: "Approve" }).click();
  await expect(request).toHaveCount(0);
  await visit(page, "/account", "Account");
  await page.getByRole("button", { name: "Create event" }).first().click();
  const form = new EventForm(page);
  await form.fillRequired(title);
  await form.publish.click();
  await new Card(page).expectTitle(title);
  const d = new Discover(visitor.page);
  await d.open("/?radius=50");
  await d.search.fill(title);
  await d.expectCount(1);
  await d.openMarker(title);
  await new Card(visitor.page).expectTitle(title);
});

test("J-2 an attendee follows an event that changes and is cancelled", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee");
  const event = await org.api.create(eventIn(area, { title: "Story Cup" }));
  const d = new Discover(att.page), seen = new Card(att.page), own = new Card(org.page), form = new EventForm(org.page);
  await d.open();
  await d.openMarker("Story Cup");
  await seen.going.click();
  await expect(seen.withdraw).toBeVisible();
  await own.open(event.id);
  await own.edit.click();
  await form.fill("Venue name", "Moved Hall");
  await form.save.click();
  await expect(form.save).toBeHidden();
  await visit(att.page, "/inbox", "Inbox");
  await rowOf(att.page, "Story Cup was changed").click();
  await expect(att.page.getByRole("definition")).toContainText("Moved Hall");
  await own.open(event.id);
  await own.cancelEvent.click();
  await own.confirm.getByRole("button", { name: "Cancel event" }).click();
  await expect(own.tag("Cancelled")).toBeVisible();
  await visit(att.page, "/my-events", "My events");
  const row = rowOf(att.page, "Story Cup");
  await expect(row).toContainText("Cancelled");
  await row.getByRole("button", { name: "Remove from my events" }).click();
  await expect(row).toHaveCount(0);
});

test("J-3 a visitor filters, logs in through 'I'm going' and marks as paid", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), person = await actor("attendee"), { page } = await actor("visitor");
  await org.api.create(eventIn(area, { title: "Paid Cup", sport: "fencing", price_amount: 900, price_currency: "HUF" }));
  await org.api.create(eventIn(area, { title: "Other Cup" }));
  const d = new Discover(page), card = new Card(page);
  await d.open();
  await d.filter(async (s) => {
    await s.getByRole("button", { name: "Fencing" }).click();
    await s.getByRole("button", { name: "Paid" }).click();
  });
  await d.expectCount(1);
  await d.openMarker("Paid Cup");
  await card.going.click();
  await logIn(page, person.username, person.password);
  await card.expectTitle("Paid Cup");
  await card.paid.click();
  await card.expectGoing(1);
  await expect(card.paid).toBeChecked();
  await visit(page, "/my-events", "My events");
  await expect(rowOf(page, "Paid Cup").getByText("Paid", { exact: true })).toBeVisible();
});
