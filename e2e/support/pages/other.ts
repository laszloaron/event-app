import { expect, type Locator, type Page } from "@playwright/test";

/** Fill in and send the log-in page that is open. */
export async function logIn(page: Page, username: string, password: string): Promise<void> {
  await page.getByRole("textbox", { name: /^Username/ }).fill(username);
  await page.getByRole("textbox", { name: /^Password/ }).fill(password);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
}
/** Fill in and send the registration page that is open. */
export async function signUp(page: Page, username: string, password = "Strong-pass-987!"): Promise<void> {
  await page.getByRole("textbox", { name: /^Username/ }).fill(username);
  await page.getByRole("textbox", { name: /^Email/ }).fill(`${username}@example.com`);
  await page.getByRole("textbox", { name: /^Password/ }).fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
}
export const tabs = (page: Page): Locator => page.getByRole("navigation", { name: "Main" }).getByRole("link");
/** A row (event, draft or message) on a list page. */
export const rowOf = (page: Page, text: string | RegExp): Locator =>
  page.getByRole("main").getByRole("button").filter({ hasText: text });
export const expectNotFound = (page: Page): Promise<void> =>
  expect(page.getByRole("heading", { name: "This page doesn't exist" })).toBeVisible();
/** Open a list page and wait until its data has loaded. */
export async function visit(page: Page, path: string, heading: string): Promise<void> {
  await page.goto(path);
  await expect(page.getByRole("heading", { name: heading, exact: true, level: 1 })).toBeVisible();
  await page.waitForLoadState("networkidle");
}
