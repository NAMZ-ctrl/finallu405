import { prisma } from "@/db/db";

const DEFAULT_ZONE = "INTERSTATE" as const;

export async function calcShipping(state: string, city?: string): Promise<number> {
  const normalizedState = state.toLowerCase();
  const normalizedCity = city?.toLowerCase() ?? "";

  let zone: "LAGOS" | "IBADAN" | "INTERSTATE" = "INTERSTATE";

  if (normalizedState === "lagos") {
    zone = "LAGOS";
  } else if (normalizedState === "oyo" && normalizedCity.includes("ibadan")) {
    zone = "IBADAN";
  }

  const rate = await prisma.shippingRate.findUnique({ where: { zone } });
  return Number(rate?.price ?? 10000);
}