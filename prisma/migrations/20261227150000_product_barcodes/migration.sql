-- AlterTable
ALTER TABLE "Product" ADD COLUMN "barcode" TEXT;

-- Backfill deterministic unique valid EAN-13 codes (prefix 200 + 9-digit sequence + GS1 check digit)
WITH numerados AS (
  SELECT
    "id",
    '200' || LPAD((ROW_NUMBER() OVER (ORDER BY "createdAt" ASC, "id" ASC))::text, 9, '0') AS base12
  FROM "Product"
  WHERE "barcode" IS NULL
),
con_digito AS (
  SELECT
    "id",
    base12 || (
      (10 - (
        (
          SUBSTRING(base12, 1, 1)::int * 1 +
          SUBSTRING(base12, 2, 1)::int * 3 +
          SUBSTRING(base12, 3, 1)::int * 1 +
          SUBSTRING(base12, 4, 1)::int * 3 +
          SUBSTRING(base12, 5, 1)::int * 1 +
          SUBSTRING(base12, 6, 1)::int * 3 +
          SUBSTRING(base12, 7, 1)::int * 1 +
          SUBSTRING(base12, 8, 1)::int * 3 +
          SUBSTRING(base12, 9, 1)::int * 1 +
          SUBSTRING(base12, 10, 1)::int * 3 +
          SUBSTRING(base12, 11, 1)::int * 1 +
          SUBSTRING(base12, 12, 1)::int * 3
        ) % 10
      )) % 10
    )::text AS ean13
  FROM numerados
)
UPDATE "Product" AS p
SET "barcode" = c.ean13
FROM con_digito AS c
WHERE p."id" = c."id";

-- Enforce non-null uniqueness
ALTER TABLE "Product" ALTER COLUMN "barcode" SET NOT NULL;

CREATE UNIQUE INDEX "Product_barcode_key" ON "Product"("barcode");
