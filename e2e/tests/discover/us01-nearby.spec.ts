import { test, expect, needsTimeToday, P1, P1D, eventIn, dayAt, fromNow, HOUR, MINUTE, setEventTimes, Discover } from "../../support/kit";

test.beforeEach(needsTimeToday);

test("US01-1 today's upcoming and ongoing nearby events are shown", P1D, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area, { title: "Soon" }));
  const live = await org.api.create(eventIn({ lat: area.lat + 0.05, lng: area.lng }, { title: "Live" }));
  setEventTimes(live.id, fromNow(-HOUR), fromNow(HOUR));
  const d = new Discover(visitor.page);
  await d.open();
  await d.expectCount(2);
  await expect(d.marker("Soon")).toHaveCount(1);
  await expect(d.marker("Live")).toHaveCount(1);
});

test("US01-2 far, tomorrow's, cancelled, ended and draft events are not shown", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn(area, { title: "Visible" }));
  await org.api.create(eventIn({ lat: area.lat + 0.3, lng: area.lng }, { title: "Far" }));
  await org.api.create(eventIn(area, { title: "Tomorrow", start_at: dayAt(1, 12) }));
  await org.api.cancel((await org.api.create(eventIn(area, { title: "Cancelled" }))).id);
  setEventTimes((await org.api.create(eventIn(area, { title: "Ended" }))).id, fromNow(-2 * MINUTE), fromNow(-MINUTE));
  await org.api.create(eventIn(area, { title: "Draft" }), "draft");
  const d = new Discover(visitor.page);
  await d.open();
  await d.expectCount(1);
  await expect(d.pins).toHaveCount(1);
  await expect(d.marker("Visible")).toHaveCount(1);
});

test("US01-3 changing the radius updates the markers", P1, async ({ actor, area }) => {
  const org = await actor("organizer"), visitor = await actor("visitor");
  await org.api.create(eventIn({ lat: area.lat + 0.135, lng: area.lng }, { title: "15 km" }));
  const d = new Discover(visitor.page);
  await d.open();
  await d.expectCount(0);
  await d.setRadius(20);
  await d.expectCount(1);
  await expect(d.marker("15 km")).toHaveCount(1);
  await d.setRadius(10);
  await d.expectCount(0);
  await expect(d.pins).toHaveCount(0);
});
