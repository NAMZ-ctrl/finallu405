import { prisma } from "@/db/db";

const DEFAULT_ZONE = "INTERSTATE" as const;

export async function calcShipping(state: string, city?: string): Promise<number> {
  const zone = state.toLowerCase() === "lagos" ? "LAGOS" : "INTERSTATE";
  const rate = await prisma.shippingRate.findUnique({ where: { zone } });
  return Number(rate?.price ?? 10000);
}