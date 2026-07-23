"use client";

import { useState } from "react";
import ShippingAddressForm from "./shipping-address";
import OrderSummary from "./order-summary";
import { getLiveShippingPrice } from "@/actions/checkout.action";
import { round2 } from "@/libs/helper";
import { Cart } from "@/libs/validators";
import { calculateOrderTotals } from "@/libs/pricing";

interface SearchParams {
  source?: string;
  productId?: string;
  qty?: string;
  size?: string;
  color?: string;
}

interface CheckoutClientProps {
  initialCart: {
    items: Cart[];
    itemsPrice: number;
    shippingPrice: number;
    taxPrice: number;
    totalPrice: number;
  };
  searchParams?: SearchParams;
}

export interface AppliedDiscount {
  id: string;
  code: string;
  type: "PERCENTAGE" | "FIXED_AMOUNT" | "FREE_SHIPPING";
  value: number;
}

export default function CheckoutClient({
  initialCart,
  searchParams,
}: CheckoutClientProps) {
  const [shippingPrice, setShippingPrice] = useState<number | null>(null);
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);
  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscount | null>(null);

  const handleAddressChange = async (state: string, city: string) => {
    setIsCalculatingShipping(true);
    try {
      const price = await getLiveShippingPrice(state, city);
      setShippingPrice(price);
    } finally {
      setIsCalculatingShipping(false);
    }
  };

  const currentShipping = shippingPrice ?? 0;

  // use the same calculateOrderTotals from pricing.ts so client preview
  // matches exactly what createOrder will compute server-side
  const totals = calculateOrderTotals({
    itemsPrice: initialCart.itemsPrice,
    shippingPrice: currentShipping,
    taxPrice: initialCart.taxPrice,
    discount: appliedDiscount,
  });

  const finalTotal = shippingPrice !== null ? totals.totalPrice : null;

  return (
    <>
      <div className="px-6 md:px-12 lg:px-20 py-10 border-r border-border">
        <ShippingAddressForm
          onAddressChange={handleAddressChange}
          totalPrice={finalTotal}
          currentShippingPrice={shippingPrice}
          searchParams={searchParams}
          appliedDiscount={appliedDiscount}
        />
      </div>
      <div className="md:sticky md:top-0 md:h-screen md:overflow-y-auto order-first md:order-last">
        <OrderSummary
          cart={{
            ...initialCart,
            shippingPrice: totals.shippingPrice,
            totalPrice: finalTotal ?? initialCart.totalPrice,
          }}
          isCalculatingShipping={isCalculatingShipping}
          shippingKnown={shippingPrice !== null}
          appliedDiscount={appliedDiscount}
          discountAmount={totals.discountAmount}
          onDiscountApplied={setAppliedDiscount}
        />
      </div>
    </>
  );
}