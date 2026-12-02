import { test, expect, P1, eventIn, expectNotFound } from "../../support/kit";

const PROTECTED = ["/my-events", "/inbox", "/account", "/account/drafts", "/events/new", "/admin/requests", "/admin/audit-log"];

test("ACC-4 protected pages send logged-out users to login", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), { page } = await actor("visitor");
  const event = await org.api.create(eventIn(area));
  for (const path of [...PROTECTED, `/events/${event.id}/edit`]) {
    await page.goto(path);
    await expect(page, path).toHaveURL((url) => url.pathname === "/login" && url.searchParams.get("next") === path);
  }
});

const WRONG: Record<"attendee" | "organizer" | "admin", string[]> = {
  attendee: ["/events/new", "/account/drafts", "/admin/requests", "/admin/audit-log"],
  organizer: ["/admin/requests", "/admin/audit-log"],
  admin: ["/my-events", "/inbox", "/events/new", "/account/drafts"],
};
for (const role of ["attendee", "organizer", "admin"] as const) {
  test(`ACC-5 pages for other roles are not found for a ${role}`, P1, async ({ actor }) => {
    const { page } = await actor(role);
    for (const path of WRONG[role]) {
      await page.goto(path);
      await expectNotFound(page);
    }
  });
}
test("ACC-5 unknown pages and drafts in edit mode are not found", P1, async ({ actor }) => {
  const org = await actor("organizer"), admin = await actor("admin");
  const draft = await org.api.create({ title: "Secret" }, "draft");
  for (const path of ["/no-such-page", `/events/${draft.id}/edit`]) {
    await admin.page.goto(path);
    await expectNotFound(admin.page);
  }
});
