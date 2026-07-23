/*
  Warnings:

  - The values [MAINLAND,ISLAND] on the enum `ShippingZone` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the `LagosAreaZone` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "LagosAreaZone";

-- AlterEnum
BEGIN;
CREATE TYPE "ShippingZone_new" AS ENUM ('LAGOS', 'INTERSTATE');
ALTER TABLE "ShippingRate" ALTER COLUMN "zone" TYPE "ShippingZone_new" USING ("zone"::text::"ShippingZone_new");
ALTER TYPE "ShippingZone" RENAME TO "ShippingZone_old";
ALTER TYPE "ShippingZone_new" RENAME TO "ShippingZone";
DROP TYPE "public"."ShippingZone_old";
COMMIT;