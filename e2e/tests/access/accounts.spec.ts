import { test, expect, P1, eventIn, unique, Card, logIn, signUp, tabs, visit } from "../../support/kit";

test("ACC-1 registering logs in and returns to 'next'", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), { page } = await actor("visitor");
  const event = await org.api.create(eventIn(area, { title: "Next Cup" }));
  await page.goto(`/register?next=/events/${event.id}`);
  await signUp(page, unique("new"));
  await expect(page).toHaveURL(new RegExp(`/events/${event.id}$`));
  await new Card(page).expectTitle("Next Cup");
  await expect(tabs(page).filter({ hasText: "Account" })).toBeVisible();
});

test("ACC-2 log in, log out, and a wrong password", P1, async ({ actor }) => {
  const person = await actor("attendee"), { page } = await actor("visitor");
  await page.goto("/login");
  await logIn(page, person.username, "wrong-password");
  await expect(page.getByText("Wrong username or password")).toBeVisible();
  await logIn(page, person.username, person.password);
  await expect(tabs(page).filter({ hasText: "Account" })).toBeVisible();
  await visit(page, "/account", "Account");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("button", { name: "Log out" })).toHaveCount(0);
  await page.goto("/");
  await expect(tabs(page)).toHaveText([/Discover/, /Log in/]);
});
