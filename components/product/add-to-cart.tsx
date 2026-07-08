"use client";

import { Button } from "@/components/ui/button";
import { ShoppingBagIcon } from "lucide-react";

export default function AddToCart({ isPending, action }: { isPending: boolean, action: (payload: FormData) => void }) {
  return (
    <Button
      className="h-13 rounded-2xl hover:cursor-pointer hover:opacity-80"
      type="submit"
      formAction={action}
      disabled={isPending}
    >
      <ShoppingBagIcon />
      <span>{isPending ? "Adding..." : "Add to cart"}</span>
    </Button>
  );
}