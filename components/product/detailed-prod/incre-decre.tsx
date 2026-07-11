"use client";

import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";

interface IncreDecreProps {
  qty: number;
  setQty: (qty: number) => void;
  maxQty?: number; // available stock for the currently selected size
}

export default function IncreDecre({ qty, setQty, maxQty }: IncreDecreProps) {
  const hasMax = typeof maxQty === "number";
  const atMax = hasMax && qty >= (maxQty as number);
  const disabled = hasMax && (maxQty as number) <= 0;

  const increment = () => {
    if (hasMax && qty >= (maxQty as number)) return;
    setQty(qty + 1);
  };
  const decrement = () => setQty(qty <= 1 ? 1 : qty - 1);

  return (
    <div className="flex">
      <input
        type="number"
        className="hidden"
        name="qty"
        id="qty"
        value={qty}
        readOnly
      />
      <label
        htmlFor="qty"
        className={`flex items-center p-3 border-gray-200 border-2 rounded-2xl h-13 ${
          disabled ? "opacity-50" : ""
        }`}
      >
        <Button
          className="bg-white text-black text-2xl font-bold hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
          onClick={decrement}
          type="button"
          disabled={disabled}
        >
          <Minus />
        </Button>
        <span className="font-bold">{qty}</span>
        <Button
          className="bg-white text-black text-2xl font-bold hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
          onClick={increment}
          type="button"
          disabled={disabled || atMax}
        >
          <Plus />
        </Button>
      </label>
    </div>
  );
}