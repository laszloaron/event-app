import { test, expect, needsTimeToday, P1, P1D, BUDAPEST, eventIn, unique, fromNow, HOUR, MINUTE, inputValue, Discover, Card, EventForm, type Required, tabs, visit } from "../../support/kit";

test.beforeEach(needsTimeToday);

test("US09-1 required fields are enough to publish; the event is found in search", P1D, async ({ actor }) => {
  const org = await actor("organizer", { at: BUDAPEST }), visitor = await actor("visitor", { at: BUDAPEST });
  const title = unique("Quick "), form = new EventForm(org.page);
  await form.open();
  await form.fillRequired(title);
  await form.publish.click();
  await new Card(org.page).expectTitle(title);
  const d = new Discover(visitor.page);
  await expect(async () => {
    await d.open(`/list?radius=50&q=${title}`);
    await expect(d.row(title)).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout: 60_000 });
});

test("US09-2 all fields are published and shown", P1, async ({ actor }) => {
  const org = await actor("organizer", { at: BUDAPEST }), visitor = await actor("visitor");
  const title = unique("Full "), form = new EventForm(org.page);
  await form.open();
  await form.fillRequired(title);
  await form.price("Paid");
  await form.fill("Amount", "2500");
  await form.fill("Ticket link", "https://example.com/t");
  await form.fill("Description", "Bring water");
  await form.fill("Sport explainer", "Kick the ball");
  await form.fill("Registration link", "https://example.com/r");
  await form.fill("Capacity", "30");
  await org.page.getByRole("button", { name: "Add link" }).click();
  await form.fill("URL", "https://example.com/fb");
  await form.publish.click();
  await expect(org.page).toHaveURL(/\/events\/\d+$/);
  const card = new Card(visitor.page);
  await card.open(Number(org.page.url().split("/").pop()));
  await card.expectTitle(title);
  for (const text of ["Football", "Form Hall", "5 Form Street", "Bring water", "Kick the ball", "30 spots"])
    await expect(card.root).toContainText(text);
  await expect(card.root).toContainText(/2\s?500\s?HUF/);
  await expect(card.tickets).toHaveAttribute("href", "https://example.com/t");
  await expect(card.registerLink).toHaveAttribute("href", "https://example.com/r");
  await expect(card.root.getByRole("link", { name: "Facebook" })).toHaveAttribute("href", "https://example.com/fb");
});

const required: Required[] = ["Title", "Sport", "Start", "End", "Venue name", "Address", "Pin"];
for (const missing of required) {
  test(`US09-3 without ${missing}: no publishing, but a draft is possible`, P1, async ({ actor }) => {
    const form = new EventForm((await actor("organizer", { at: BUDAPEST })).page);
    await form.open();
    await form.fillRequired("Nearly done", [missing]);
    await form.blur();
    await expect(form.publish).toBeDisabled();
    await expect(form.draft).toBeEnabled();
    if (missing !== "Title") await expect(form.field("Title")).toHaveValue("Nearly done");
    if (missing !== "Address") await expect(form.field("Address")).toHaveValue("5 Form Street");
  });
}
test("US09-3 without an amount on a paid event: no publishing, but a draft is possible", P1, async ({ actor }) => {
  const form = new EventForm((await actor("organizer", { at: BUDAPEST })).page);
  await form.open();
  await form.fillRequired("Nearly done");
  await form.price("Paid");
  await expect(form.publish).toBeDisabled();
  await expect(form.draft).toBeEnabled();
  await expect(form.field("Title")).toHaveValue("Nearly done");
});

const invalid: { name: string; spoil: (f: EventForm) => Promise<void>; error: RegExp; fix: (f: EventForm) => Promise<void> }[] = [
  { name: "end before start", spoil: (f) => f.fill("End", inputValue(fromNow(5 * MINUTE))), error: /end must be after/i, fix: (f) => f.fill("End", inputValue(fromNow(2 * HOUR))) },
  { name: "title of 2 characters", spoil: (f) => f.fill("Title", "ab"), error: /at least 3 characters/i, fix: (f) => f.fill("Title", "abc") },
  ...["0", "-1", "1.5"].map((value) => ({ name: `capacity ${value}`, spoil: (f: EventForm) => f.fill("Capacity", value), error: /whole number/i, fix: (f: EventForm) => f.fill("Capacity", "5") })),
  { name: "bad ticket link", spoil: async (f) => { await f.price("Paid"); await f.fill("Amount", "100"); await f.fill("Ticket link", "nope"); }, error: /full link/i, fix: (f) => f.fill("Ticket link", "https://example.com") },
  { name: "bad registration link", spoil: (f) => f.fill("Registration link", "nope"), error: /full link/i, fix: (f) => f.fill("Registration link", "https://example.com") },
  { name: "bad social link", spoil: async (f) => { await f.page.getByRole("button", { name: "Add link" }).click(); await f.fill("URL", "nope"); }, error: /full link/i, fix: (f) => f.fill("URL", "https://example.com") },
];
for (const { name, spoil, error, fix } of invalid) {
  test(`US09-4 ${name}: red message and both buttons off until fixed`, P1, async ({ actor }) => {
    const form = new EventForm((await actor("organizer", { at: BUDAPEST })).page);
    await form.open();
    await form.fillRequired("Valid title");
    await expect(form.publish).toBeEnabled();
    await spoil(form);
    await form.blur();
    await expect(form.page.getByText(error)).toBeVisible();
    await expect(form.draft).toBeDisabled();
    await expect(form.publish).toBeDisabled();
    await fix(form);
    await form.blur();
    await expect(form.page.getByText(error)).toBeHidden();
    await expect(form.draft).toBeEnabled();
    await expect(form.publish).toBeEnabled();
  });
}

test("US09-6 the ticket link is only offered for paid events", P1, async ({ actor }) => {
  const form = new EventForm((await actor("organizer", { at: BUDAPEST })).page);
  await form.open();
  await form.price("Free");
  await expect(form.field("Ticket link")).toHaveCount(0);
  await form.price("Paid");
  await expect(form.field("Ticket link")).toBeVisible();
  await form.price("Free");
  await expect(form.field("Ticket link")).toHaveCount(0);
});

for (const role of ["visitor", "attendee", "admin"] as const) {
  test(`US09-7 a ${role} can't create events`, P1, async ({ actor, area }) => {
    const { page, api } = await actor(role);
    await page.goto("/");
    await expect(tabs(page).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Create event" })).toHaveCount(0);
    if (role !== "visitor") {
      await visit(page, "/account", "Account");
      await expect(page.getByRole("button", { name: "Create event" })).toHaveCount(0);
    }
    await api.refused("POST", "/events", { ...eventIn(area), action: "publish" });
    await new Discover(page).open();
    await new Discover(page).expectCount(0);
  });
}
