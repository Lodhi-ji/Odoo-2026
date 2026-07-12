# AssetFlow E2E — Playwright Test Suite

This is a completely **isolated** testing environment. It has its own `package.json` and `node_modules` and does **not** touch the `frontend/` or `backend/` directories.

## Setup

```bash
# 1. Install Playwright and its browsers (one time only)
cd tests-e2e
npm install
npx playwright install

# 2. Make sure the frontend dev server is running first (in a separate terminal)
# cd ../frontend && npm run dev

# 3. Run all tests (headless)
npm test

# 4. Run with visual UI dashboard (recommended during development)
npm run test:ui

# 5. Run with a visible browser window
npm run test:headed

# 6. View the last HTML report
npm run test:report
```

## Test Structure

| File | What it covers |
|---|---|
| `tests/auth.spec.ts` | Login, Signup, RBAC route guards |
| `tests/assets.spec.ts` | Register asset, Asset lifecycle, Duplicate prevention |
| `tests/allocations.spec.ts` | Allocate, Double-allocation guard, Overdue detection |
| `tests/bookings.spec.ts` | Book resource, Overlap conflict, Past booking prevention |
| `tests/maintenance.spec.ts` | Raise ticket, Approve, State cascade |
| `tests/audits.spec.ts` | Create cycle, Verify items, Close cycle, Missing → LOST |
