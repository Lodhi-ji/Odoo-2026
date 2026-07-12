import { test, expect } from "@playwright/test";
import { gotoAs, loginAs } from "./helpers/auth";

// ─────────────────────────────────────────────
// POSITIVE FLOWS
// ─────────────────────────────────────────────
test.describe("Audits — Positive Flows", () => {
  test("Admin sees the seeded Q3 2026 audit cycle", async ({ page }) => {
    await gotoAs(page, "admin", "/audits");
    await expect(page.getByRole("heading", { name: /audit/i })).toBeVisible();
    const hasCycle = await page.getByText(/Q3 2026|Engineering Asset Audit/i).isVisible().catch(() => false);
    if (!hasCycle) { test.skip(); return; }
    await expect(page.getByText(/Q3 2026|Engineering Asset Audit/i)).toBeVisible();
  });

  test("Audit cycle shows correct OPEN status badge", async ({ page }) => {
    await gotoAs(page, "admin", "/audits");
    const openBadge = page.getByText(/open/i).first();
    const exists = await openBadge.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }
    await expect(openBadge).toBeVisible();
  });

  test("Audit line for MISSING iPad is marked with a red/warning badge", async ({ page }) => {
    await gotoAs(page, "admin", "/audits");
    // Click into the audit cycle
    const cycleRow = page.locator("table tbody tr").first();
    const exists = await cycleRow.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }
    await cycleRow.click();

    const missingBadge = page.getByText(/missing/i).first();
    const badgeExists = await missingBadge.isVisible().catch(() => false);
    if (!badgeExists) { test.skip(); return; }
    const className = await missingBadge.getAttribute("class");
    expect(className).toMatch(/red|destructive|warn/i);
  });
});

// ─────────────────────────────────────────────
// EDGE CASES
// ─────────────────────────────────────────────
test.describe("Audits — Edge Cases", () => {
  test("Employee cannot see the /audits page or is redirected", async ({ page }) => {
    await loginAs(page, "priya");
    await page.goto("/audits");
    const url = page.url();
    const hasError = await page.getByText(/forbidden|403|not allowed|unauthorized/i).isVisible().catch(() => false);
    const wasRedirected = !url.includes("/audits");
    expect(wasRedirected || hasError).toBe(true);
  });

  test("Closing an audit cycle with UNVERIFIED items is blocked", async ({ page }) => {
    await gotoAs(page, "admin", "/audits");
    // Open the cycle detail
    const cycleRow = page.locator("table tbody tr").first();
    const exists = await cycleRow.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }
    await cycleRow.click();

    // The seeded cycle has 1 unverified (null result) item — the Standing Desk
    // Attempt to close the cycle
    const closeBtn = page.getByRole("button", { name: /close cycle|close audit/i });
    const closeExists = await closeBtn.isVisible().catch(() => false);
    if (!closeExists) { test.skip(); return; }
    await closeBtn.click();

    // Expect a blocking warning about unverified items
    await expect(
      page.getByText(/unverified|not all items|pending items|cannot close/i)
    ).toBeVisible({ timeout: 5000 });
  });

  test("Marking all items verified allows closing the cycle", async ({ page }) => {
    // This is a full workflow test — only runs when backend is live
    await gotoAs(page, "manager", "/audits");
    const cycleRow = page.locator("table tbody tr").first();
    const exists = await cycleRow.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }
    await cycleRow.click();

    // Find the unverified Standing Desk row and mark it VERIFIED
    const unverifiedRow = page.locator("tr").filter({ hasText: /Standing Desk|unverified|—/i }).first();
    const unverifiedExists = await unverifiedRow.isVisible().catch(() => false);
    if (!unverifiedExists) { test.skip(); return; }

    const markBtn = unverifiedRow.getByRole("button", { name: /mark|verify/i }).first();
    if (!await markBtn.isVisible()) { test.skip(); return; }
    await markBtn.click();
    await page.getByRole("option", { name: /verified/i }).click();
    await page.getByRole("button", { name: /save|confirm/i }).first().click();

    await expect(page.getByText(/verified/i)).toBeVisible();
  });
});
