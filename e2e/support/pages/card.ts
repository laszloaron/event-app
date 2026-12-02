import { expect, type Locator, type Page } from "@playwright/test";

/** The event card (a sheet over the current screen). */
export class Card {
  readonly root: Locator;
  readonly going: Locator;
  readonly withdraw: Locator;
  readonly paid: Locator;
  readonly tickets: Locator;
  readonly registerLink: Locator;
  readonly edit: Locator;
  readonly cancelEvent: Locator;
  /** The "Are you sure?" dialog in front of the card. */
  readonly confirm: Locator;
  constructor(readonly page: Page) {
    this.root = page.getByRole("dialog").filter({ has: page.getByRole("button", { name: "Share" }) });
    this.going = this.root.getByRole("button", { name: "I'm going" });
    this.withdraw = this.root.getByRole("button", { name: "Cancel my attendance" });
    this.paid = this.root.getByRole("checkbox", { name: "I have paid" });
    this.tickets = this.root.getByRole("link", { name: "Get tickets" });
    this.registerLink = this.root.getByRole("link", { name: "Register" });
    this.edit = this.root.getByRole("button", { name: "Edit" });
    this.cancelEvent = this.root.getByRole("button", { name: "Cancel event" });
    this.confirm = page.getByRole("dialog", { name: /Are you sure|Cancel this event/ });
  }
  async open(id: number): Promise<void> {
    await this.page.goto(`/events/${id}`);
    await expect(this.root.getByRole("heading", { name: "Organizer" })).toBeVisible();
  }
  async expectTitle(title: string): Promise<void> {
    await expect(this.root.getByRole("heading", { name: title, exact: true })).toBeVisible();
  }
  tag = (text: string): Locator => this.root.getByText(text, { exact: true });
  expectGoing = (count: number): Promise<void> => expect(this.root).toContainText(new RegExp(`(?<!\\d)${count} going`));
  close = (): Promise<void> => this.root.getByRole("button", { name: "Close" }).click();
}
