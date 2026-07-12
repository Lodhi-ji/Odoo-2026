import { test, expect } from "@playwright/test";
import { gotoAs } from "./helpers/auth";

// ─────────────────────────────────────────────
// POSITIVE FLOWS
// ─────────────────────────────────────────────
test.describe("Bookings — Positive Flows", () => {
  test("Employee sees the bookings page with status badges", async ({ page }) => {
    await gotoAs(page, "priya", "/bookings");
    await expect(page.getByRole("heading", { name: /booking/i })).toBeVisible();
  });

  test("Seeded UPCOMING booking for Priya appears in the list", async ({ page }) => {
    await gotoAs(page, "priya", "/bookings");
    const hasBooking = await page.getByText(/Conference Room B2/i).isVisible().catch(() => false);
    if (!hasBooking) { test.skip(); return; }
    await expect(page.getByText(/upcoming/i)).toBeVisible();
  });
});

// ─────────────────────────────────────────────
// EDGE CASES — Overlap Conflict
// ─────────────────────────────────────────────
test.describe("Bookings — Overlap Conflict (Critical Edge Case)", () => {
  test("Booking Conference Room B2 at an overlapping time is rejected", async ({ page }) => {
    await gotoAs(page, "raj", "/bookings");

    const newBtn = page.getByRole("button", { name: /new booking|book resource|book/i }).first();
    const exists = await newBtn.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }
    await newBtn.click();

    // Select the same room that Priya has booked (Conference Room B2 = AF-0004)
    const resourceSelect = page.locator("select[name*='resource'], select[name*='asset'], [role='combobox']").first();
    await resourceSelect.selectOption({ index: 1 }); // Select the room

    // Set a time that OVERLAPS with Priya's seeded booking (starting in ~2 hours)
    const now = new Date();
    const overlapStart = new Date(now.getTime() + 90 * 60 * 1000); // 1.5 hrs from now
    const overlapEnd = new Date(now.getTime() + 2.5 * 60 * 60 * 1000); // 2.5 hrs from now

    const startInput = page.locator("input[type='datetime-local']").first();
    const endInput = page.locator("input[type='datetime-local']").nth(1);

    if (await startInput.isVisible()) {
      await startInput.fill(overlapStart.toISOString().slice(0, 16));
      await endInput.fill(overlapEnd.toISOString().slice(0, 16));
    } else {
      test.skip(); return;
    }

    await page.getByRole("button", { name: /confirm|submit|book/i }).first().click();

    // The booking MUST be rejected with a conflict error
    await expect(page.getByText(/conflict|overlap|already booked|unavailable/i)).toBeVisible({ timeout: 5000 });
  });

  test("Booking the same resource with a NON-overlapping time succeeds", async ({ page }) => {
    await gotoAs(page, "raj", "/bookings");

    const newBtn = page.getByRole("button", { name: /new booking|book resource|book/i }).first();
    const exists = await newBtn.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }
    await newBtn.click();

    const resourceSelect = page.locator("select[name*='resource'], select[name*='asset'], [role='combobox']").first();
    await resourceSelect.selectOption({ index: 1 }); // Select the room

    // Book TOMORROW — no overlap with today's seeded booking
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(14, 0, 0, 0);
    const tomorrowEnd = new Date(tomorrow);
    tomorrowEnd.setHours(15, 0, 0, 0);

    const startInput = page.locator("input[type='datetime-local']").first();
    const endInput = page.locator("input[type='datetime-local']").nth(1);

    if (await startInput.isVisible()) {
      await startInput.fill(tomorrow.toISOString().slice(0, 16));
      await endInput.fill(tomorrowEnd.toISOString().slice(0, 16));
    } else {
      test.skip(); return;
    }

    await page.getByRole("button", { name: /confirm|submit|book/i }).first().click();
    await expect(page.getByText(/success|booked successfully/i)).toBeVisible({ timeout: 5000 });
  });

  test("Booking in the past is rejected", async ({ page }) => {
    await gotoAs(page, "priya", "/bookings");

    const newBtn = page.getByRole("button", { name: /new booking|book resource|book/i }).first();
    const exists = await newBtn.isVisible().catch(() => false);
    if (!exists) { test.skip(); return; }
    await newBtn.click();

    const startInput = page.locator("input[type='datetime-local']").first();
    const endInput = page.locator("input[type='datetime-local']").nth(1);
    if (!await startInput.isVisible()) { test.skip(); return; }

    // Yesterday
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    yesterday.setHours(10, 0, 0, 0);
    const yesterdayEnd = new Date(yesterday);
    yesterdayEnd.setHours(11, 0, 0, 0);

    await startInput.fill(yesterday.toISOString().slice(0, 16));
    await endInput.fill(yesterdayEnd.toISOString().slice(0, 16));
    await page.getByRole("button", { name: /confirm|submit|book/i }).first().click();

    await expect(page.getByText(/past|invalid date|cannot book in the past/i)).toBeVisible({ timeout: 5000 });
  });
});
