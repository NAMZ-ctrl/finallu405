"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cart-store";

export default function CartIcon({ initialCount }: { initialCount: number }) {
  const count = useCartStore((s) => s.count);
  const setCount = useCartStore((s) => s.setCount);
  const [bump, setBump] = useState(false);

  // seed the store once from the server-fetched cart on mount
  useEffect(() => {
    setCount(initialCount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // pop animation whenever count changes
  useEffect(() => {
    if (count === 0) return;
    setBump(true);
    const timeout = setTimeout(() => setBump(false), 300);
    return () => clearTimeout(timeout);
  }, [count]);

  return (
    <Link href="/cart" className="relative hover:opacity-70 transition-opacity">
      <ShoppingCart id="cart-icon-anchor" size={20} strokeWidth={1.75} />
      {count > 0 && (
        <span
          className={`absolute -top-2 -right-2 min-w-4 h-4 px-1 rounded-full bg-foreground text-background
            text-[10px] font-semibold flex items-center justify-center transition-transform duration-200
            ${bump ? "scale-125" : "scale-100"}`}
        >
          {count}
        </span>
      )}
    </Link>
  );
}