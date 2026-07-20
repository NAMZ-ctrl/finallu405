"use client";

import { useCurrency } from "@/context/currency-context";

export function OrderPrice({ amount }: { amount: number }) {
  const { money } = useCurrency();
  return <>{money(amount)}</>;
}