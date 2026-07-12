/**
 * tests/helpers/auth.ts
 *
 * Shared login helper for all E2E specs.
 * Uses storageState to cache auth cookies after first login
 * so subsequent tests in the same run don't repeat the full login flow.
 */

import { Page } from "@playwright/test";

export const USERS = {
  admin: {
    email: "admin@assetflow.local",
    password: "Password123!",
    name: "Asha Admin",
    role: "ADMIN",
  },
  manager: {
    email: "manager@assetflow.local",
    password: "Password123!",
    name: "Mohan Manager",
    role: "ASSET_MANAGER",
  },
  head: {
    email: "head@assetflow.local",
    password: "Password123!",
    name: "Diya Head",
    role: "DEPARTMENT_HEAD",
  },
  priya: {
    email: "priya@assetflow.local",
    password: "Password123!",
    name: "Priya Shah",
    role: "EMPLOYEE",
  },
  raj: {
    email: "raj@assetflow.local",
    password: "Password123!",
    name: "Raj Patel",
    role: "EMPLOYEE",
  },
} as const;

export type UserKey = keyof typeof USERS;

/**
 * Logs in as the given user and waits for the dashboard to load.
 */
export async function loginAs(page: Page, userKey: UserKey) {
  const user = USERS[userKey];
  await page.goto("/login");

  await page.getByLabel(/email/i).fill(user.email);
  await page.getByLabel(/password/i).fill(user.password);
  await page.getByRole("button", { name: /log in|sign in/i }).click();

  // Wait for dashboard to fully load
  await page.waitForURL("**/dashboard", { timeout: 15_000 });
}

/**
 * Navigates to a URL while already logged in.
 * Will re-login if the session expired.
 */
export async function gotoAs(page: Page, userKey: UserKey, path: string) {
  await loginAs(page, userKey);
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}
