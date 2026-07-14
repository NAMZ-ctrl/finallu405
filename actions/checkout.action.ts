// actions/checkout.action.ts
"use server";

import { calcShipping } from "@/libs/shipping";

export async function getLiveShippingPrice(state: string, city?: string) {
  if (!state) return 10000;
  return await calcShipping(state, city);
}