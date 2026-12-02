import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  globalSetup: "./global-setup.ts",
  fullyParallel: true,
  workers: 4,
  retries: 0, // A test that passes only sometimes is a finding, so it must not be hidden.
  timeout: 60_000,
  expect: { timeout: 8_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://localhost",
    locale: "en-GB",
    timezoneId: "Europe/Budapest",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "desktop", grep: /@desktop/, use: { ...devices["Desktop Chrome"] } },
  ],
});
