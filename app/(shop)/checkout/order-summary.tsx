"use client";

import Image from "next/image";
import { CircleHelp, Tag, X } from "lucide-react";
import { formatCurrency } from "@/libs/helper";
import { Cart } from "@/libs/validators";
import { useState, useTransition } from "react";
import { applyDiscountCode } from "@/actions/discount.action";
import { toast } from "sonner";
import type { AppliedDiscount } from "./checkout-client";

interface OrderSummaryProps {
  cart: {
    items: Cart[];
    itemsPrice: number;
    shippingPrice: number;
    taxPrice: number;
    totalPrice: number;
  };
  isCalculatingShipping?: boolean;
  shippingKnown?: boolean;
  appliedDiscount: AppliedDiscount | null;
  discountAmount: number;
  onDiscountApplied: (discount: AppliedDiscount | null) => void;
}

function PriceSkeleton({ className = "w-20 h-4" }: { className?: string }) {
  return (
    <span
      className={`inline-block ${className} rounded bg-muted-foreground/20 animate-pulse`}
    />
  );
}

export default function OrderSummary({
  cart,
  isCalculatingShipping,
  shippingKnown = false,
  appliedDiscount,
  discountAmount,
  onDiscountApplied,
}: OrderSummaryProps) {
  const [codeInput, setCodeInput] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleApply = () => {
    if (!codeInput.trim()) return;
    startTransition(async () => {
      // pass the raw itemsPrice from cart for min order validation
      const res = await applyDiscountCode(codeInput, cart.itemsPrice);
      if (res.success && res.discount) {
        onDiscountApplied({
          id: res.discount.id,
          code: res.discount.code,
          type: res.discount.type as AppliedDiscount["type"],
          value: Number(res.discount.value),
        });
        setCodeInput("");
        toast.success("Discount applied");
      } else {
        toast.error(res.message ?? "Invalid code");
      }
    });
  };

  const handleRemove = () => {
    onDiscountApplied(null);
    toast.success("Discount removed");
  };

  return (
    <div className="bg-muted/40 border-l border-border px-8 py-10 min-h-full">
      {/* items */}
      <div className="space-y-4 mb-6">
        {cart.items.map((item) => (
          <div
            key={`${item.slug}-${item.size}-${item.color}-${item.qty}`}
            className="flex items-start gap-3"
          >
            <div className="relative shrink-0">
              <div className="w-14 h-14 rounded-lg border border-border overflow-hidden bg-background">
                <Image
                  src={item.image}
                  alt={item.name}
                  width={56}
                  height={56}
                  className="object-cover w-full h-full"
                />
              </div>
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-foreground text-background text-[10px] font-medium flex items-center justify-center">
                {item.qty}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium leading-snug">{item.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {item.size}
                {item.color ? ` · ${item.color}` : ""}
              </p>
            </div>

            <span className="text-sm font-medium shrink-0">
              {formatCurrency(Number(item.price) * Number(item.qty))}
            </span>
          </div>
        ))}
      </div>

      {/* discount code input */}
      <div className="mb-4">
        {appliedDiscount ? (
          <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/20">
            <div className="flex items-center gap-2 text-sm">
              <Tag className="size-3.5 text-green-600" />
              <span className="font-mono font-semibold text-green-700 dark:text-green-400">
                {appliedDiscount.code}
              </span>
              <span className="text-xs text-muted-foreground">
                {appliedDiscount.type === "PERCENTAGE"
                  ? `${appliedDiscount.value}% off`
                  : appliedDiscount.type === "FIXED_AMOUNT"
                    ? `${formatCurrency(appliedDiscount.value)} off`
                    : "Free shipping"}
              </span>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleApply()}
              placeholder="Discount code"
              className="flex-1 border border-border rounded-lg px-3 py-2 text-sm bg-background outline-none focus:border-foreground transition-colors uppercase placeholder:normal-case placeholder:text-muted-foreground"
            />
            <button
              type="button"
              onClick={handleApply}
              disabled={isPending || !codeInput.trim()}
              className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isPending ? "..." : "Apply"}
            </button>
          </div>
        )}
      </div>

      <div className="border-t border-border pt-4 space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Subtotal</span>
          <span className="text-foreground font-medium">
            {formatCurrency(Number(cart.itemsPrice))}
          </span>
        </div>

        {/* discount line */}
        {appliedDiscount && discountAmount > 0 && (
          <div className="flex justify-between text-sm text-green-600 dark:text-green-400">
            <span>Discount ({appliedDiscount.code})</span>
            <span className="font-medium">-{formatCurrency(discountAmount)}</span>
          </div>
        )}

        {/* shipping */}
        <div className="flex justify-between text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            Shipping
            <CircleHelp className="size-3.5" />
          </span>
          <span className="text-foreground font-medium">
            {appliedDiscount?.type === "FREE_SHIPPING" ? (
              <span className="text-green-600 font-medium">Free</span>
            ) : isCalculatingShipping ? (
              <PriceSkeleton />
            ) : shippingKnown ? (
              formatCurrency(Number(cart.shippingPrice))
            ) : (
              <span className="text-xs text-muted-foreground italic">
                Enter your location
              </span>
            )}
          </span>
        </div>

        {cart.taxPrice > 0 && (
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Tax</span>
            <span className="text-foreground font-medium">
              {formatCurrency(Number(cart.taxPrice))}
            </span>
          </div>
        )}
      </div>

      <div className="border-t border-border mt-4 pt-4 flex justify-between items-baseline">
        <span className="font-medium">Total</span>
        <div className="flex items-baseline gap-1">
          <span className="text-xs text-muted-foreground">NGN</span>
          <span className="text-lg font-semibold">
            {isCalculatingShipping ? (
              <PriceSkeleton className="w-24 h-5" />
            ) : shippingKnown ? (
              formatCurrency(Number(cart.totalPrice))
            ) : (
              <span className="text-xs text-muted-foreground italic">
                Select location
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}