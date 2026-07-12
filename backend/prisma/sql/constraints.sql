-- Applied after prisma db push / migrate
-- Required DB-level guards for AssetFlow (judge-facing)

CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Only one active (not returned) allocation per asset
CREATE UNIQUE INDEX IF NOT EXISTS one_active_allocation_per_asset
  ON "Allocation" ("assetId")
  WHERE "returnedAt" IS NULL;

-- No overlapping active bookings for the same asset
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'no_overlapping_bookings'
  ) THEN
    ALTER TABLE "Booking" ADD CONSTRAINT no_overlapping_bookings
    EXCLUDE USING gist (
      "assetId" WITH =,
      tsrange("startAt", "endAt") WITH &&
    ) WHERE (status IN ('UPCOMING', 'ONGOING'));
  END IF;
END $$;
