import { test, expect, P1, MINUTE, rowOf, visit } from "../../support/kit";

test("US21-1 pending requests show account details", P1, async ({ actor }) => {
  const person = await actor("attendee"), admin = await actor("admin");
  await person.api.ok("POST", "/me/organizer-request");
  await visit(admin.page, "/admin/requests", "Moderation");
  const card = admin.page.getByRole("article").filter({ hasText: person.username });
  await expect(card).toContainText(`${person.username}@example.com`);
  await expect(card).toContainText("Member since");
});

for (const decision of ["Approve", "Reject"] as const) {
  test(`US21-2 ${decision} sets the role, sends a message and is logged`, P1, async ({ actor }) => {
    const person = await actor("attendee"), admin = await actor("admin");
    const request = await person.api.ok("POST", "/me/organizer-request");
    await visit(admin.page, "/admin/requests", "Moderation");
    const card = admin.page.getByRole("article").filter({ hasText: person.username });
    const before = Date.now();
    await card.getByRole("button", { name: decision }).click();
    await expect(card).toHaveCount(0);
    expect((await person.api.ok("GET", "/me")).role).toBe(decision === "Approve" ? "organizer" : "attendee");
    await visit(person.page, "/inbox", "Inbox");
    await expect(rowOf(person.page, decision === "Approve" ? "was approved" : "was rejected")).toBeVisible();
    const log = await admin.api.ok<any[]>("GET", "/admin/audit-log");
    const entry = log.find((e) => e.target_id === request.id && e.action === `organizer_${decision.toLowerCase()}`);
    expect(entry?.actor_username).toBe(admin.username);
    expect(Math.abs(Date.parse(entry.created_at) - before)).toBeLessThan(MINUTE);
    await visit(admin.page, "/admin/audit-log", "Moderation");
    await expect(rowOf(admin.page, new RegExp(`${admin.username}.*${decision === "Approve" ? "approved" : "rejected"}`)).first()).toBeVisible();
  });
}
