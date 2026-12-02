import { test, expect, needsTimeToday, P1, BUDAPEST, eventIn, unique, Discover, Card, EventForm, rowOf, visit } from "../../support/kit";

test.beforeEach(needsTimeToday);

test("US25-1 a draft keeps its values and can be saved again", P1, async ({ actor }) => {
  const { page } = await actor("organizer", { at: BUDAPEST });
  const form = new EventForm(page), title = unique("Draft ");
  await form.open();
  await form.fillRequired(title, ["Start", "End", "Pin"]);
  await form.fill("Description", "First idea");
  await form.draft.click();
  await expect(page.getByRole("status").filter({ hasText: /draft/i })).toBeVisible();
  const reopen = async (): Promise<void> => {
    await visit(page, "/account/drafts", "My drafts");
    await page.getByRole("main").getByText(title).click();
    await expect(form.field("Title")).toHaveValue(title);
  };
  await reopen();
  await expect(form.sport.locator("option:checked")).toHaveText("Football");
  await expect(form.field("Venue name")).toHaveValue("Form Hall");
  await expect(form.field("Address")).toHaveValue("5 Form Street");
  await expect(form.field("Description")).toHaveValue("First idea");
  await form.fill("Description", "Second idea");
  await form.draft.click();
  await expect(page.getByRole("status").filter({ hasText: /draft/i })).toBeVisible();
  await reopen();
  await expect(form.field("Description")).toHaveValue("Second idea");
});

test("US25-2 a completed draft can be published", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  const draft = await org.api.create({ ...eventIn(area, { title: "Ready Cup" }), sport: null }, "draft");
  const form = new EventForm(org.page), d = new Discover(visitor.page);
  await d.open();
  await d.expectCount(0);
  await form.open(draft.id);
  await form.sport.selectOption({ label: "Football" });
  await form.publish.click();
  await new Card(org.page).expectTitle("Ready Cup");
  await d.open();
  await expect(d.marker("Ready Cup")).toHaveCount(1);
  await visit(org.page, "/account/drafts", "My drafts");
  await expect(rowOf(org.page, "Ready Cup")).toHaveCount(0);
});

test("US25-4 nobody else can see a draft", P1, async ({ actor, area }) => {
  const org = await actor("organizer");
  const draft = await org.api.create(eventIn(area, { title: "Hidden Cup" }), "draft");
  for (const role of ["visitor", "attendee", "organizer", "admin"] as const) {
    const { page, api } = await actor(role);
    expect((await api.refused("GET", `/events/${draft.id}`)).status).toBe(404);
    const d = new Discover(page);
    await d.open("/?q=Hidden");
    await d.expectCount(0);
    await d.open("/list");
    await expect(d.row("Hidden Cup")).toHaveCount(0);
    await page.goto(`/events/${draft.id}`);
    await expect(page.getByText(/doesn't exist/)).toBeVisible();
    await expect(page.getByText("Hidden Cup")).toHaveCount(0);
    if (role === "organizer") {
      await visit(page, "/account/drafts", "My drafts");
      await expect(rowOf(page, "Hidden Cup")).toHaveCount(0);
    }
  }
});
