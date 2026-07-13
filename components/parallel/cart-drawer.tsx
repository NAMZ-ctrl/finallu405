"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import ParallelCart from "./parallel-cart";
import { InsertCart } from "@/libs/validators";
import { useEffect, useState } from "react";

export default function CartDrawer({ cart }: { cart?: InsertCart }) {
  const router = useRouter();
  const [visible, setVisible] = useState(false);

  // trigger the enter animation on mount
  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleClose = () => {
    // play exit animation, then navigate back
    setVisible(false);
    setTimeout(() => {
      router.back();
    }, 300); // matches transition duration
  };

  return (
    <>
      {/* backdrop */}
      <div
        onClick={handleClose}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ease-out
          ${visible ? "opacity-100" : "opacity-0"}`}
      />

      {/* drawer panel */}
      <div
        className={`fixed top-0 right-0 h-dvh w-full sm:w-100 bg-background z-50 shadow-xl
          overflow-y-auto flex flex-col
          transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]
          ${visible ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-base">Cart</h3>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
              {cart?.items.length ?? 0} {(cart?.items.length ?? 0) === 1 ? "item" : "items"}
            </span>
          </div>
          <button
            onClick={handleClose}
            aria-label="Close cart"
            className="p-1.5 rounded-md hover:bg-muted transition-colors duration-200"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* content */}
        <div className="flex-1 overflow-y-auto p-4">
          <ParallelCart cart={cart} />
        </div>
      </div>
    </>
  );
}