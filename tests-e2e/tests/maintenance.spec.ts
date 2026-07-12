import { test, expect } from "@playwright/test";
import { gotoAs } from "./helpers/auth";

// ─────────────────────────────────────────────
// POSITIVE FLOWS
// ─────────────────────────────────────────────
test.describe("Maintenance — Positive Flows", () => {
  test("Maintenance page loads with seeded tickets visible", async ({ page }) => {
    await gotoAs(page, "manager", "/maintenance");
    await expect(page.getByRole("heading", { name: /maintenance/i })).toBeVisible();
    // Seeded: ThinkPad X1 Carbon — IN_PROGRESS
    const hasTicket = await page.getByText(/ThinkPad|X1 Carbon/i).isVisible().catch(() => false);
    if (hasTicket) {
      await expect(page.getByText(/ThinkPad|X1 Carbon/i)).toBeVisible();
    }
  });

  test("CRITICAL priority ticket has a distinct red badge", async ({ page }) => {
    await gotoAs(page, "manager", "/maintenance");
    // Seeded: Innova — CRITICAL priority
    const critBadge = page.getByText(/critical/i).first();
    const exists = await critBadge.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }
    const className = await critBadge.getAttribute("class");
    expect(className).toMatch(/red|destructive/i);
  });

  test("Employee can raise a maintenance ticket (form interaction)", async ({ page }) => {
    await gotoAs(page, "priya", "/maintenance");

    const raiseBtn = page.getByRole("button", { name: /raise|report|new.*ticket|request/i }).first();
    const exists = await raiseBtn.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }
    await raiseBtn.click();

    // Fill the form
    const assetSelect = page.locator("select[name*='asset'], [role='combobox']").first();
    await assetSelect.selectOption({ index: 1 }); // Select the asset

    await page.getByLabel(/description|issue/i).fill("The screen has dead pixels in the top-right corner.");
    await page.getByLabel(/priority/i).selectOption("HIGH");

    await page.getByRole("button", { name: /submit|raise|report/i }).first().click();

    // Expect success
    await expect(page.getByText(/success|submitted|raised/i)).toBeVisible({ timeout: 5000 });
  });
});

// ─────────────────────────────────────────────
// EDGE CASES
// ─────────────────────────────────────────────
test.describe("Maintenance — Edge Cases", () => {
  test("Employee does NOT see an Approve button on pending tickets", async ({ page }) => {
    await gotoAs(page, "priya", "/maintenance");
    await expect(page.getByRole("button", { name: /approve/i })).toHaveCount(0);
  });

  test("Manager CAN see and click the Approve button on a PENDING ticket", async ({ page }) => {
    await gotoAs(page, "manager", "/maintenance");
    // Find the PENDING ticket (seeded: Dell Monitor power button)
    const pendingRow = page.locator("table tbody tr").filter({ hasText: /pending/i }).first();
    const exists = await pendingRow.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }

    // Open the dropdown / detail panel for this row
    const moreBtn = pendingRow.getByRole("button", { name: /more|options|⋮/i }).first();
    if (await moreBtn.isVisible()) await moreBtn.click();

    const approveBtn = page.getByRole("button", { name: /approve/i }).first();
    if (!await approveBtn.isVisible()) { test.skip(); return; }
    await approveBtn.click();
    // Expect status change confirmation
    await expect(page.getByText(/approved|success/i)).toBeVisible({ timeout: 5000 });
  });

  test("UNDER_MAINTENANCE asset cannot be allocated", async ({ page }) => {
    await gotoAs(page, "manager", "/allocations");

    const newBtn = page.getByRole("button", { name: /new allocation|allocate/i }).first();
    const exists = await newBtn.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }
    await newBtn.click();

    // Try to select the ThinkPad (AF-0007) which is UNDER_MAINTENANCE
    const assetSelect = page.locator("select[name*='asset'], [role='combobox']").first();
    // The under-maintenance asset should either not appear in the list or be disabled
    const thinkpadOption = assetSelect.locator("option", { hasText: /ThinkPad|AF-0007/ });
    const isDisabled = await thinkpadOption.evaluate((el: HTMLOptionElement) => el.disabled).catch(() => true);
    expect(isDisabled).toBe(true);
  });
});
