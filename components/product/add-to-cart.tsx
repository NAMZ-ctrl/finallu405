"use client";

import { Button } from "@/components/ui/button";
import { ShoppingBagIcon } from "lucide-react";
import { useRef } from "react";
import { flyToCart } from "@/libs/fly-to-cart";

export default function AddToCart({
  isPending,
  action,
  disabled,
}: {
  isPending: boolean;
  action: (payload: FormData) => void;
  disabled?: boolean;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isDisabled = isPending || disabled;

  return (
    <Button
      ref={buttonRef}
      className="h-13 rounded-2xl hover:cursor-pointer hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
      type="submit"
      formAction={action}
      disabled={isDisabled}
      onClick={() => {
        if (buttonRef.current && !isDisabled) flyToCart(buttonRef.current);
      }}
    >
      <ShoppingBagIcon />
      <span>{isPending ? "Adding..." : "Add to cart"}</span>
    </Button>
  );
}
