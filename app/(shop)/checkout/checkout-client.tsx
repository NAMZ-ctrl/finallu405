"use client";

import { useState } from "react";
import ShippingAddressForm from "./shipping-address";
import OrderSummary from "./order-summary";
import { getLiveShippingPrice } from "@/actions/checkout.action";
import { round2 } from "@/libs/helper";
import { Cart } from "@/libs/validators";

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

export default function CheckoutClient({
  initialCart,
  searchParams,
}: CheckoutClientProps) {
  // null = user hasn't picked a location yet
  const [shippingPrice, setShippingPrice] = useState<number | null>(null);
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);

  const handleAddressChange = async (state: string, city: string) => {
    setIsCalculatingShipping(true);
    try {
      const price = await getLiveShippingPrice(state, city);
      setShippingPrice(price);
    } finally {
      setIsCalculatingShipping(false);
    }
  };

  // only compute total when we have a real shipping price
  const totalPrice =
    shippingPrice !== null
      ? round2(initialCart.itemsPrice + shippingPrice + initialCart.taxPrice)
      : null;

  return (
    <>
      <div className="px-6 md:px-12 lg:px-20 py-10 border-r border-border">
        <ShippingAddressForm
          onAddressChange={handleAddressChange}
          totalPrice={totalPrice}
          currentShippingPrice={shippingPrice}
          searchParams={searchParams}
        />
      </div>
      <div className="md:sticky md:top-0 md:h-screen md:overflow-y-auto order-first md:order-last">
        <OrderSummary
          cart={{
            ...initialCart,
            shippingPrice: shippingPrice ?? 0,
            totalPrice: totalPrice ?? initialCart.totalPrice,
          }}
          isCalculatingShipping={isCalculatingShipping}
          shippingKnown={shippingPrice !== null}
        />
      </div>
    </>
  );
}