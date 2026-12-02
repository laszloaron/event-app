import { test, expect, needsTimeToday, P1, eventIn, Discover } from "../../support/kit";

test.beforeEach(needsTimeToday);

test("US03-1 no match shows a helpful message and filters still work", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area));
  const d = new Discover(visitor.page);
  await d.open("/?sport=tennis");
  await expect(d.noEvents).toBeVisible();
  await expect(d.page.getByText(/wider radius or fewer filters/).filter({ visible: true })).toBeVisible();
  await d.filter((s) => s.getByRole("button", { name: "Football" }).click());
  await d.expectCount(1);
  await expect(d.noEvents).toBeHidden();
});
