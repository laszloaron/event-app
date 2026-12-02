import { expect, type Locator, type Page } from "@playwright/test";

/** The Discover screen: map, list, search and filters. */
export class Discover {
  readonly search: Locator;
  readonly rows: Locator;
  readonly noEvents: Locator;
  readonly pins: Locator;
  constructor(readonly page: Page) {
    this.search = page.getByRole("searchbox", { name: "Search events" });
    this.rows = page.getByRole("main").getByRole("button").filter({ hasText: /(\d\d:\d\d|Now) · / });
    this.noEvents = page.getByRole("heading", { name: "No events found" });
    this.pins = page.locator(".leaflet-marker-pane").getByRole("button", { includeHidden: true });
  }
  async open(path = "/"): Promise<void> {
    await this.page.goto(path);
    await expect(this.page.getByText(/^\d+ events?$/)).toBeVisible();
  }
  /** One event's marker. The full title is the marker's tooltip. */
  marker(title: string): Locator { return this.page.locator(".leaflet-marker-icon").and(this.page.getByTitle(title, { exact: true })); }
  /** A group marker shows only a number. */
  groups(): Locator { return this.pins.filter({ hasText: /^\d+$/ }); }
  row(title: string): Locator { return this.rows.filter({ hasText: title }); }
  async openMarker(title: string): Promise<void> { await this.marker(title).locator("span").first().click(); }
  async show(view: "Map" | "List"): Promise<void> {
    await this.page.getByRole("group", { name: "View" }).getByRole("button", { name: view }).click();
  }
  async expectCount(count: number): Promise<void> {
    await expect(this.page.getByText(count === 1 ? "1 event" : `${count} events`, { exact: true })).toBeVisible();
  }
  /** Number of events on the map: single markers plus the numbers on the groups. */
  async eventsOnMap(): Promise<number> {
    const texts = await this.pins.allTextContents();
    return texts.reduce((sum, t) => sum + (/^\d+$/.test(t.trim()) ? Number(t) : 1), 0);
  }
  /** Change filters in the filter sheet, then close it. */
  async filter(change: (sheet: Locator) => Promise<void>): Promise<void> {
    await this.page.getByRole("button", { name: /^Filters/ }).click();
    const sheet = this.page.getByRole("dialog", { name: "Filters" });
    await change(sheet);
    await sheet.getByRole("button", { name: /^Show/ }).click();
    await expect(sheet).toBeHidden();
  }
  setRadius = (km: number): Promise<void> => this.filter((s) => s.getByRole("slider").fill(String(km)));
  /** Exactly these rows, in this order. */
  async expectTitles(titles: string[]): Promise<void> {
    await expect(this.rows).toHaveCount(titles.length);
    for (const [i, title] of titles.entries()) await expect(this.rows.nth(i)).toContainText(title);
  }
}
