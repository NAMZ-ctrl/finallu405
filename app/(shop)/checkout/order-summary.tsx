import Image from "next/image";
import { CircleHelp } from "lucide-react";
import { formatCurrency } from "@/libs/helper";
import { Cart } from "@/libs/validators";

interface OrderSummaryProps {
  cart: {
    items: Cart[];
    itemsPrice: number;
    shippingPrice: number;
    taxPrice: number;
    totalPrice: number;
  };
  isCalculatingShipping?: boolean;
  shippingKnown?: boolean; // false = user hasn't picked a location yet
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
}: OrderSummaryProps) {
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

      <div className="border-t border-border pt-4 space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Subtotal</span>
          <span className="text-foreground font-medium">
            {formatCurrency(Number(cart.itemsPrice))}
          </span>
        </div>

        <div className="flex justify-between text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            Shipping
            <CircleHelp className="size-3.5" />
          </span>
          <span className="text-foreground font-medium">
            {isCalculatingShipping ? (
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