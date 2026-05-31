-- CreateEnum
CREATE TYPE "ShopItemType" AS ENUM ('SKIN', 'BACKGROUND', 'SOUND');

-- CreateEnum
CREATE TYPE "Rarity" AS ENUM ('COMMON', 'RARE', 'EPIC', 'LEGENDARY');

-- CreateEnum
CREATE TYPE "AgentBackground" AS ENUM ('MEADOW', 'CITY_NIGHT', 'SPACE', 'COZY_ROOM', 'BEACH');

-- CreateEnum
CREATE TYPE "AgentSound" AS ENUM ('CLASSIC', 'LOFI', 'NATURE', 'RETRO');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "agent_background" "AgentBackground",
ADD COLUMN     "agent_sound" "AgentSound";

-- CreateTable
CREATE TABLE "shop_items" (
    "id" TEXT NOT NULL,
    "type" "ShopItemType" NOT NULL,
    "rarity" "Rarity" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price_points" INTEGER NOT NULL,
    "asset_value" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shop_items_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "shop_items_price_nonneg" CHECK ("price_points" >= 0)
);

-- CreateTable
CREATE TABLE "inventory_items" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "item_id" TEXT NOT NULL,
    "owned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "equipped" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "inventory_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "monthly_settlements" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "points" INTEGER NOT NULL,
    "settled_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "monthly_settlements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "inventory_items_user_id_equipped_idx" ON "inventory_items"("user_id", "equipped");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_items_user_id_item_id_key" ON "inventory_items"("user_id", "item_id");

-- CreateIndex
CREATE UNIQUE INDEX "monthly_settlements_user_id_month_key" ON "monthly_settlements"("user_id", "month");

-- AddForeignKey
ALTER TABLE "inventory_items" ADD CONSTRAINT "inventory_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_items" ADD CONSTRAINT "inventory_items_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "shop_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monthly_settlements" ADD CONSTRAINT "monthly_settlements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
