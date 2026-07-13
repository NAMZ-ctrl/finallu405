"use client";

import { useState } from "react";
import ShippingAddressForm from "./shipping-address";
import OrderSummary from "./order-summary";
import { getLiveShippingPrice } from "@/actions/checkout.action";
import { round2 } from "@/libs/helper";
import { Cart } from "@/libs/validators";

interface CheckoutClientProps {
  initialCart: {
    items: Cart[];
    itemsPrice: number;
    shippingPrice: number;
    taxPrice: number;
    totalPrice: number;
  };

}

export default function CheckoutClient({ initialCart }: CheckoutClientProps) {
  const [shippingPrice, setShippingPrice] = useState(initialCart.shippingPrice);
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

  const totalPrice = round2(initialCart.itemsPrice + shippingPrice + initialCart.taxPrice);

  return (
    <>
      <div className="px-6 md:px-12 lg:px-20 py-10 border-r border-border">
        <ShippingAddressForm onAddressChange={handleAddressChange} totalPrice={totalPrice}/>
      </div>
      <div className="md:sticky md:top-0 md:h-screen md:overflow-y-auto order-first md:order-last">
        <OrderSummary
          cart={{ ...initialCart, shippingPrice, totalPrice }}
          isCalculatingShipping={isCalculatingShipping}
        />
      </div>
    </>
  );
}