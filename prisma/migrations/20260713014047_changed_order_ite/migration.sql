-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text;

-- Drop the old composite primary key
ALTER TABLE "OrderItem" DROP CONSTRAINT "orderItems_productID_pk";

-- Set the new single-column primary key
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id");