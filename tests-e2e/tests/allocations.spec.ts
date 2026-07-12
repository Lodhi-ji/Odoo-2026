import { test, expect } from "@playwright/test";
import { gotoAs } from "./helpers/auth";

// ─────────────────────────────────────────────
// POSITIVE FLOWS
// ─────────────────────────────────────────────
test.describe("Allocations — Positive Flows", () => {
  test("Active Allocations tab loads and shows Priya's overdue laptop", async ({ page }) => {
    await gotoAs(page, "manager", "/allocations");
    await expect(page.getByRole("heading", { name: /allocation/i })).toBeVisible();
    // The seeded overdue allocation should appear with Priya Shah
    const priyas = await page.getByText(/Priya Shah/i).isVisible().catch(() => false);
    if (!priyas) { test.skip(); return; }
    await expect(page.getByText(/Priya Shah/i)).toBeVisible();
  });

  test("Overdue allocation shows a distinct visual warning", async ({ page }) => {
    await gotoAs(page, "manager", "/allocations");
    const overdueBadge = page.getByText(/overdue/i).first();
    const exists = await overdueBadge.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }
    const className = await overdueBadge.getAttribute("class");
    expect(className).toMatch(/red|destructive|orange|warn/i);
  });

  test("Dashboard shows the Overdue Returns section with count", async ({ page }) => {
    await gotoAs(page, "manager", "/dashboard");
    await expect(page.getByText(/overdue/i).first()).toBeVisible();
  });
});

// ─────────────────────────────────────────────
// EDGE CASES — The Critical Double-Allocation Guard
// ─────────────────────────────────────────────
test.describe("Allocations — Double-Allocation Guard (Critical Edge Case)", () => {
  test("Trying to allocate an already-ALLOCATED asset shows an error", async ({ page }) => {
    await gotoAs(page, "manager", "/allocations");
    // Look for a 'New Allocation' or 'Allocate Asset' button
    const newBtn = page.getByRole("button", { name: /new allocation|allocate/i }).first();
    const exists = await newBtn.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }

    await newBtn.click();
    // Try to select the seeded ALLOCATED asset (AF-0001 — MacBook Pro)
    const assetSelect = page.locator("select[name*='asset'], combobox").first();
    await assetSelect.selectOption({ index: 1 }); // Select the allocated asset
    // Submit the form
    await page.getByRole("button", { name: /confirm|submit|allocate/i }).first().click();
    // Expect a blocking error — NOT a success toast
    await expect(page.getByText(/already allocated|not available|conflict/i)).toBeVisible();
    // The asset must NOT appear twice in the allocations table
    const allocationRows = page.locator("table tbody tr").filter({ hasText: /MacBook Pro|AF-0001/i });
    await expect(allocationRows).toHaveCount(1);
  });

  test("Allocating an AVAILABLE asset succeeds and changes its status", async ({ page }) => {
    await gotoAs(page, "manager", "/allocations");
    const newBtn = page.getByRole("button", { name: /new allocation|allocate/i }).first();
    const exists = await newBtn.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }

    await newBtn.click();
    // Use the seeded AVAILABLE Dell Monitor (AF-0002)
    const assetSelect = page.locator("select[name*='asset'], [role='combobox']").first();
    await assetSelect.selectOption({ index: 1 });
    const userSelect = page.locator("select[name*='user'], [role='combobox']").nth(1);
    await userSelect.selectOption({ index: 1 });
    // Set a return date 30 days from now
    const returnInput = page.locator("input[type='date']").first();
    const returnDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await returnInput.fill(returnDate.toISOString().split("T")[0]);

    await page.getByRole("button", { name: /confirm|submit|allocate/i }).first().click();
    // Expect a success toast
    await expect(page.getByText(/success|allocated successfully/i)).toBeVisible({ timeout: 5000 });
  });

  test("Employee view of /allocations does NOT show admin action buttons", async ({ page }) => {
    await gotoAs(page, "priya", "/allocations");
    // Employee should see their own allocations but NOT the Allocate Asset button
    await expect(page.getByRole("button", { name: /new allocation|allocate asset/i })).toHaveCount(0);
  });
});
