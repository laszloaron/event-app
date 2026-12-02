import { test, expect, P1, type Actor, eventIn, Card, rowOf, visit } from "../../support/kit";

/** Decide a person's pending request as admin. */
async function decide(admin: Actor, username: string, decision: "approve" | "reject"): Promise<void> {
  const pending = await admin.api.ok<any[]>("GET", "/admin/organizer-requests?status=pending");
  await admin.api.ok("POST", `/admin/organizer-requests/${pending.find((r) => r.user.username === username).id}/${decision}`);
}

test("US20-1 a sent request is pending and can't be sent twice", P1, async ({ actor }) => {
  const { page, api } = await actor("attendee");
  await visit(page, "/account", "Account");
  await page.getByRole("button", { name: "Become an organizer" }).click();
  await expect(page.getByText("Pending", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Become an organizer" })).toHaveCount(0);
  expect((await api.refused("POST", "/me/organizer-request")).status).toBe(409);
});

test("US20-2 approval gives a message and organizer features", P1, async ({ actor, area }) => {
  const person = await actor("attendee"), admin = await actor("admin"), other = await actor("organizer");
  await person.api.ok("POST", "/me/organizer-request");
  await decide(admin, person.username, "approve");
  await visit(person.page, "/inbox", "Inbox");
  await expect(rowOf(person.page, "request was approved")).toBeVisible();
  await visit(person.page, "/account", "Account");
  await expect(person.page.getByRole("button", { name: "Create event" })).toBeVisible();
  await expect(person.page.getByRole("button", { name: /My drafts/ })).toBeVisible();
  const card = new Card(person.page);
  const own = await person.api.create(eventIn(area));
  await card.open(own.id);
  await expect(card.edit).toBeVisible();
  await expect(card.cancelEvent).toBeVisible();
  await card.open((await other.api.create(eventIn(area))).id); // still has attendee features
  await card.going.click();
  await expect(card.withdraw).toBeVisible();
});

test("US20-3 after a rejection a new request can be sent", P1, async ({ actor }) => {
  const person = await actor("attendee"), admin = await actor("admin");
  await person.api.ok("POST", "/me/organizer-request");
  await decide(admin, person.username, "reject");
  await visit(person.page, "/inbox", "Inbox");
  await expect(rowOf(person.page, "request was rejected")).toBeVisible();
  await visit(person.page, "/account", "Account");
  await person.page.getByRole("button", { name: "Become an organizer" }).click();
  await expect(person.page.getByText("Pending", { exact: true })).toBeVisible();
});
