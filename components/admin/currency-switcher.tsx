"use client";

import { useCurrency } from "@/context/currency-context";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CurrencyCode } from "@/libs/currency";

export default function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency();

  return (
    <Select value={currency} onValueChange={(v) => setCurrency(v as CurrencyCode)}>
      <SelectTrigger className="w-24 h-8 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="NGN">NGN ₦</SelectItem>
        <SelectItem value="USD">USD $</SelectItem>
        <SelectItem value="GBP">GBP £</SelectItem>
      </SelectContent>
    </Select>
  );
}