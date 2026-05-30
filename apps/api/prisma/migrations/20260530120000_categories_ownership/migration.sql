-- Redesign categories to single-table ownership via nullable `user_id`
-- (NULL = global/default category, otherwise = owning user).
-- IMPORTANT ordering: backfill owners from `user_categories` and read `isDefault`
-- BEFORE dropping them. Prisma applies each migration in a transaction on
-- PostgreSQL, so any failure below rolls the whole migration back.

-- 1. Add nullable owner column (no FK / index yet, so backfill can run first)
ALTER TABLE "categories" ADD COLUMN "user_id" TEXT;

-- 2. Backfill: non-default categories -> their owner from the join table
UPDATE "categories" c
SET "user_id" = uc."user_id"
FROM "user_categories" uc
WHERE uc."category_id" = c."id" AND c."isDefault" = false;

-- 2b. Orphan cleanup: non-default categories with no link are dead rows.
--     Reassign their expenses to the base ("Інше") category, then delete them.
--     STRICT asserts exactly one base row (NO_DATA_FOUND / TOO_MANY_ROWS otherwise).
DO $$
DECLARE
  base_count INT;
  base_id INT;
  reassigned INT;
  deleted INT;
BEGIN
  SELECT count(*) INTO base_count FROM "categories" WHERE "isBase" = true;

  IF base_count > 1 THEN
    RAISE EXCEPTION 'Migration aborted: multiple base categories found (%)', base_count;
  ELSIF base_count = 0 THEN
    -- Fresh / unseeded DB: the base category is created by the seed, which runs AFTER
    -- migrate deploy. With no categories yet there are no orphans to clean — skip safely.
    RAISE NOTICE 'categories_ownership: no base category (fresh DB) — skipping orphan cleanup';
  ELSE
    SELECT id INTO base_id FROM "categories" WHERE "isBase" = true;

    UPDATE "expenses" SET "category_id" = base_id
    WHERE "category_id" IN (
      SELECT id FROM "categories" WHERE "isDefault" = false AND "user_id" IS NULL
    );
    GET DIAGNOSTICS reassigned = ROW_COUNT;

    DELETE FROM "categories" WHERE "isDefault" = false AND "user_id" IS NULL;
    GET DIAGNOSTICS deleted = ROW_COUNT;

    RAISE NOTICE 'categories_ownership: base_id=%, orphan expenses reassigned=%, orphan categories deleted=%',
      base_id, reassigned, deleted;
  END IF;
END $$;

-- 2c. Guard: every expense must still reference a category
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "expenses" WHERE "category_id" IS NULL) THEN
    RAISE EXCEPTION 'Migration aborted: orphaned expenses with NULL category_id';
  END IF;
END $$;

-- 3. Drop the legacy join table (its data was consumed above)
ALTER TABLE "user_categories" DROP CONSTRAINT "user_categories_category_id_fkey";
ALTER TABLE "user_categories" DROP CONSTRAINT "user_categories_user_id_fkey";
DROP TABLE "user_categories";

-- 4. Owner index + per-user unique title + FK
CREATE INDEX "categories_user_id_idx" ON "categories"("user_id");
CREATE UNIQUE INDEX "categories_user_id_title_key" ON "categories"("user_id", "title");
ALTER TABLE "categories" ADD CONSTRAINT "categories_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- 5. Drop the legacy isDefault column (read by the backfill above — drop last)
ALTER TABLE "categories" DROP COLUMN "isDefault";
