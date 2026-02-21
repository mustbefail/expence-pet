-- AlterTable
ALTER TABLE "categories" ADD COLUMN     "default_category_id" INTEGER;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_default_category_id_fkey" FOREIGN KEY ("default_category_id") REFERENCES "default_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
