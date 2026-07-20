"use server";

import { calcShipping } from "@/libs/shipping";

export async function getLiveShippingPrice(
  state: string,
  city?: string,
): Promise<number | null> {
  if (!state) return null; // null = no location selected yet
  return await calcShipping(state, city);
}