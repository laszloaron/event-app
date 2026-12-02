import { expect, type Locator, type Page } from "@playwright/test";
import { fromNow, HOUR, inputValue, MINUTE } from "../dates";

export type Required = "Title" | "Sport" | "Start" | "End" | "Venue name" | "Address" | "Pin";

/** The create/edit event form. */
export class EventForm {
  readonly draft: Locator;
  readonly preview: Locator;
  readonly publish: Locator;
  readonly save: Locator;
  constructor(readonly page: Page) {
    this.draft = page.getByRole("button", { name: "Save as draft" });
    this.preview = page.getByRole("button", { name: "Preview" });
    this.publish = page.getByRole("button", { name: "Publish" });
    this.save = page.getByRole("button", { name: "Save changes" });
  }
  async open(id?: number): Promise<void> {
    await this.page.goto(id ? `/events/${id}/edit` : "/events/new");
    await expect(this.field("Title")).toBeVisible();
  }
  field = (name: string): Locator => this.page.getByRole("textbox", { name: new RegExp(`^${name}( \\*)?$`) });
  get sport(): Locator { return this.page.getByRole("combobox", { name: /^Sport/ }); }
  fill = (name: string, value: string): Promise<void> => this.field(name).fill(value);
  price = (kind: "Free" | "Paid"): Promise<void> =>
    this.page.getByRole("group", { name: "Price" }).getByRole("button", { name: kind }).click();
  /** Fill every required field except the ones to skip. */
  async fillRequired(title: string, skip: Required[] = []): Promise<void> {
    const want = (f: Required): boolean => !skip.includes(f);
    if (want("Title")) await this.fill("Title", title);
    if (want("Sport")) await this.sport.selectOption({ label: "Football" });
    if (want("Start")) await this.fill("Start", inputValue(fromNow(10 * MINUTE)));
    if (want("End")) await this.fill("End", inputValue(fromNow(2 * HOUR)));
    if (want("Venue name")) await this.fill("Venue name", "Form Hall");
    if (want("Address")) await this.fill("Address", "5 Form Street");
    if (want("Pin")) await this.page.locator(".leaflet-container").click();
    await this.price("Free");
  }
  /** Leave the current field, so its error message can appear. */
  blur = (): Promise<void> => this.page.getByRole("heading", { name: "Basics" }).click();
}
