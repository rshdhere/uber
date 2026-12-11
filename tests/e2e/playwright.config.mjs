import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: "**/*.spec.mjs",
  workers: 1,
  outputDir: "./test-results",
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    channel: "chromium",
    trace: "retain-on-failure",
  },
});
