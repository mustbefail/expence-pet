-- Rename categories."isBase" -> "is_base" for snake_case consistency with the rest of the
-- schema (matches the `@map("is_base")` mapping). RENAME preserves data — unlike Prisma's
-- auto-generated DROP+ADD, which would reset every isBase value to the default (false).
ALTER TABLE "categories" RENAME COLUMN "isBase" TO "is_base";
