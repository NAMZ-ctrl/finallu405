"use client";

import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";

interface IncreDecreProps {
  qty: number;
  setQty: (qty: number) => void;
}

const MAX_QTY_PER_ORDER = 10; // generic cap, unrelated to actual stock

export default function IncreDecre({ qty, setQty }: IncreDecreProps) {
  const atMax = qty >= MAX_QTY_PER_ORDER;

  const increment = () => {
    if (atMax) return;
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
        className="flex items-center p-3 border-gray-200 border-2 rounded-2xl h-13"
      >
        <Button
          className="bg-white text-black text-2xl font-bold hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
          onClick={decrement}
          type="button"
        >
          <Minus />
        </Button>
        <span className="font-bold">{qty}</span>
        <Button
          className="bg-white text-black text-2xl font-bold hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
          onClick={increment}
          type="button"
          disabled={atMax}
        >
          <Plus />
        </Button>
      </label>
    </div>
  );
}