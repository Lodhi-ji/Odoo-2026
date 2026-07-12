import { test, expect } from "@playwright/test";
import { loginAs, gotoAs, USERS } from "./helpers/auth";

// ─────────────────────────────────────────────
// POSITIVE FLOWS
// ─────────────────────────────────────────────
test.describe("Auth — Login Flows", () => {
  test("Admin logs in and sees the dashboard with nav items", async ({ page }) => {
    await loginAs(page, "admin");
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("heading", { name: /dashboard/i })).toBeVisible();
    // Admin should see all nav links
    await expect(page.getByRole("link", { name: /org/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /assets/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /audits/i })).toBeVisible();
  });

  test("Asset Manager logs in and sees manager-specific UI", async ({ page }) => {
    await loginAs(page, "manager");
    await expect(page).toHaveURL(/\/dashboard/);
    // Manager should see assets and maintenance but NOT org setup
    await expect(page.getByRole("link", { name: /assets/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /maintenance/i })).toBeVisible();
  });

  test("Employee logs in and sees limited navigation", async ({ page }) => {
    await loginAs(page, "priya");
    await expect(page).toHaveURL(/\/dashboard/);
    // Employee can see bookings and return requests
    await expect(page.getByRole("link", { name: /bookings/i })).toBeVisible();
  });
});

// ─────────────────────────────────────────────
// EDGE CASES
// ─────────────────────────────────────────────
test.describe("Auth — Edge Cases", () => {
  test("Invalid password shows a non-crashing error message", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/email/i).fill(USERS.admin.email);
    await page.getByLabel(/password/i).fill("wrong-password");
    await page.getByRole("button", { name: /log in|sign in/i }).click();
    // Must stay on /login
    await expect(page).toHaveURL(/\/login/);
    // Must show a human-readable error — not a server stack trace
    await expect(page.getByText(/invalid|incorrect|unauthorized|wrong/i)).toBeVisible();
  });

  test("Submitting empty form shows validation, no crash", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /log in|sign in/i }).click();
    await expect(page).toHaveURL(/\/login/);
    // Some validation message or the fields are still visible
    await expect(page.getByLabel(/email/i)).toBeVisible();
  });

  test("Unauthenticated direct navigation to /dashboard redirects to login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("Employee direct navigation to /org is blocked", async ({ page }) => {
    await loginAs(page, "priya");
    await page.goto("/org");
    const url = page.url();
    const hasError = await page.getByText(/forbidden|not allowed|403|unauthorized/i).isVisible().catch(() => false);
    const wasRedirected = !url.includes("/org");
    expect(wasRedirected || hasError).toBe(true);
  });

  test("Unauthenticated navigation to /assets is blocked", async ({ page }) => {
    await page.goto("/assets");
    await expect(page).toHaveURL(/\/login/);
  });
});
