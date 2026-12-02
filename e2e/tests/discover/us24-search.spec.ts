import { test, expect, needsTimeToday, P1, eventIn, Discover } from "../../support/kit";

test.beforeEach(needsTimeToday);

test("US24-1 search finds part of a title in any case, on map and list", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area, { title: "Sunday Cup" }));
  await org.api.create(eventIn(area, { title: "Night Run" }));
  const d = new Discover(visitor.page);
  await d.open();
  await d.search.fill("nDaY c");
  await d.expectCount(1);
  await expect(d.marker("Sunday Cup")).toHaveCount(1);
  await d.show("List");
  await d.expectTitles(["Sunday Cup"]);
});
