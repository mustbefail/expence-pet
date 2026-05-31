-- CreateEnum
CREATE TYPE "ExpenseImpression" AS ENUM ('NEEDED', 'IMPULSE', 'REWARD', 'NEUTRAL');

-- CreateEnum
CREATE TYPE "AdviceVerdict" AS ENUM ('CAUTION', 'OK');

-- CreateEnum
CREATE TYPE "AdviceOutcome" AS ENUM ('PENDING', 'BOUGHT', 'WITHHELD');

-- CreateEnum
CREATE TYPE "ReflectionSentiment" AS ENUM ('SATISFIED', 'NEUTRAL', 'REGRET');

-- AlterTable
ALTER TABLE "expenses" ADD COLUMN     "impression" "ExpenseImpression";

-- CreateTable
CREATE TABLE "purchase_advices" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "category_id" INTEGER NOT NULL,
    "description" TEXT,
    "advice_text" TEXT NOT NULL,
    "verdict" "AdviceVerdict" NOT NULL,
    "outcome" "AdviceOutcome" NOT NULL DEFAULT 'PENDING',
    "linked_expense_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),

    CONSTRAINT "purchase_advices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "expense_reflections" (
    "id" TEXT NOT NULL,
    "expense_id" TEXT NOT NULL,
    "sentiment" "ReflectionSentiment",
    "due_at" TIMESTAMPTZ(3) NOT NULL,
    "answered_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "expense_reflections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "purchase_advices_linked_expense_id_key" ON "purchase_advices"("linked_expense_id");

-- CreateIndex
CREATE INDEX "purchase_advices_user_id_created_at_idx" ON "purchase_advices"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "purchase_advices_user_id_outcome_idx" ON "purchase_advices"("user_id", "outcome");

-- CreateIndex
CREATE UNIQUE INDEX "expense_reflections_expense_id_key" ON "expense_reflections"("expense_id");

-- CreateIndex
CREATE INDEX "expense_reflections_due_at_answered_at_idx" ON "expense_reflections"("due_at", "answered_at");

-- AddForeignKey
ALTER TABLE "purchase_advices" ADD CONSTRAINT "purchase_advices_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_advices" ADD CONSTRAINT "purchase_advices_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_advices" ADD CONSTRAINT "purchase_advices_linked_expense_id_fkey" FOREIGN KEY ("linked_expense_id") REFERENCES "expenses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expense_reflections" ADD CONSTRAINT "expense_reflections_expense_id_fkey" FOREIGN KEY ("expense_id") REFERENCES "expenses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill: one post-purchase reflection per existing expense, due 3 days after the expense date.
-- `date` is a DATE column; `(date + interval '3 days') AT TIME ZONE 'UTC'` yields the same UTC
-- instant the service computes via Date.UTC(y, m, d+3) — the AT TIME ZONE 'UTC' is load-bearing
-- (a bare cast would skew by the session TZ offset). Idempotent via ON CONFLICT on the unique
-- expense_id, so re-running is a no-op. id is TEXT, so cast the generated uuid.
INSERT INTO "expense_reflections" ("id", "expense_id", "due_at", "created_at")
SELECT gen_random_uuid()::text, "id", ("date" + INTERVAL '3 days') AT TIME ZONE 'UTC', CURRENT_TIMESTAMP
FROM "expenses"
ON CONFLICT ("expense_id") DO NOTHING;
