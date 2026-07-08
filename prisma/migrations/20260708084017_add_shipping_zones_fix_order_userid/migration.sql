-- CreateEnum
CREATE TYPE "ShippingZone" AS ENUM ('INTERSTATE', 'MAINLAND', 'ISLAND');

-- CreateTable
CREATE TABLE "ShippingRate" (
    "id" TEXT NOT NULL,
    "zone" "ShippingZone" NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "ShippingRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LagosAreaZone" (
    "id" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "zone" "ShippingZone" NOT NULL,

    CONSTRAINT "LagosAreaZone_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ShippingRate_zone_key" ON "ShippingRate"("zone");

-- CreateIndex
CREATE UNIQUE INDEX "LagosAreaZone_area_key" ON "LagosAreaZone"("area");
