import { test, expect, P1, type Actor, eventIn, Card, EventForm, rowOf, visit } from "../../support/kit";

/** The admin edits the title by clicking. */
async function adminRenames(admin: Actor, id: number, title: string): Promise<void> {
  const card = new Card(admin.page), form = new EventForm(admin.page);
  await card.open(id);
  await card.edit.click();
  await form.fill("Title", title);
  await form.save.click();
  await expect(form.save).toBeHidden();
}

test("US17-1 an admin edits any event; organizer and attendee are told", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), att = await actor("attendee"), admin = await actor("admin"), visitor = await actor("visitor");
  const event = await org.api.create(eventIn(area, { title: "Rude Cup" }));
  await att.api.rsvp(event.id);
  await adminRenames(admin, event.id, "Polite Cup");
  const card = new Card(visitor.page);
  await card.open(event.id);
  await card.expectTitle("Polite Cup");
  for (const [person, text] of [[org, "admin edited your event"], [att, "was changed"]] as const) {
    await visit(person.page, "/inbox", "Inbox");
    await rowOf(person.page, text).click();
    await expect(person.page.getByRole("deletion")).toHaveText("Rude Cup");
    await expect(person.page.getByRole("definition")).toContainText("Polite Cup");
  }
});
