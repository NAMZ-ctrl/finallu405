import { prisma } from "@/db/db";

const DEFAULT_ZONE = "INTERSTATE" as const;

export async function calcShipping(state: string, city?: string): Promise<number> {
  let zone: "INTERSTATE" | "MAINLAND" | "ISLAND" = DEFAULT_ZONE;

  if (state?.toLowerCase() === "lagos" && city) {
    const match = await prisma.lagosAreaZone.findFirst({
      where: { area: { equals: city, mode: "insensitive" } },
    });
    zone = match?.zone ?? "MAINLAND";
  }

  const rate = await prisma.shippingRate.findUnique({ where: { zone } });
  return Number(rate?.price ?? 10000);
}