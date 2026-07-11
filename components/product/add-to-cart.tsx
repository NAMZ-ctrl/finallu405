"use client";

import { Button } from "@/components/ui/button";
import { ShoppingBagIcon } from "lucide-react";
import { useRef } from "react";
import { flyToCart } from "@/libs/fly-to-cart";

export default function AddToCart({
  isPending,
  action,
}: {
  isPending: boolean;
  action: (payload: FormData) => void;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <Button
      ref={buttonRef}
      className="h-13 rounded-2xl hover:cursor-pointer hover:opacity-80"
      type="submit"
      formAction={action}
      disabled={isPending}
      onClick={() => {
        if (buttonRef.current) flyToCart(buttonRef.current);
      }}
    >
      <ShoppingBagIcon />
      <span>{isPending ? "Adding..." : "Add to cart"}</span>
    </Button>
  );
}