"use client";

import { Button } from "@/components/ui/button";
import SizeContainer from "./sizes-comp";
import { toast } from "sonner";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import IncreDecre from "./incre-decre";
import Description from "./description";
import AddToCart from "@/components/product/add-to-cart";
import { addToCart } from "@/actions/cart.action";
import { useActionState, useState } from "react";
import { Product, Variant } from "@/prisma/app/generated/prisma/client";
import ColorContainer from "./color-comp";
import { buyNow } from "@/actions/buy.action";
import { useCartStore } from "@/store/cart-store";
import { getDiscountedPrice } from "@/libs/helper";

interface ProductProp {
  product: Product;
  variants: Variant[];
}

export default function ProductInfo({ product, variants }: ProductProp) {
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);
  const incrementCart = useCartStore((s) => s.increment);

  const isSizeColor = product.productType === "SIZE_COLOR";

  const hasDiscount = product.discount > 0;
  const discountedPrice = getDiscountedPrice(Number(product.price), product.discount);

  // unique sizes for the size picker
  const uniqueSizes = [...new Map(variants.map((v) => [v.size, v])).values()];

  // unique colors for SIZE_COLOR products
  const uniqueColors = isSizeColor
    ? [...new Map(variants.filter((v) => v.color).map((v) => [v.color, v])).values()]
    : [];

  // find the exact variant matching the current selection
  const selectedVariant = variants.find((v) =>
    isSizeColor
      ? v.size === selectedSize && v.color === selectedColor
      : v.size === selectedSize,
  );
  const availableStock = selectedVariant ? Number(selectedVariant.quantity) : undefined;

  // gate: for SIZE_COLOR, both size and color must be picked and in stock
  const canAddToCart = isSizeColor
    ? !!selectedSize && !!selectedColor && availableStock !== undefined && availableStock > 0 && qty <= availableStock
    : !!selectedSize && availableStock !== undefined && availableStock > 0 && qty <= availableStock;

  // reset qty when selection changes
  useEffect(() => {
    setQty(1);
  }, [selectedSize, selectedColor]);

  const actionForm = addToCart.bind(
    null,
    product.id,
    product.name,
    product.slug,
    product.images[0],
    Number(product.price),
    selectedSize,
    selectedColor,
  );
  const buyForm = buyNow.bind(
    null,
    product.id,
    product.name,
    product.slug,
    product.images[0],
    Number(product.price),
    selectedSize,
    selectedColor,
  );

  const [state, action, isPending] = useActionState(actionForm, {});
  const [buyState, buyAction, isBuyPending] = useActionState(buyForm, {});

  useEffect(() => {
    if (state.success === true) {
      toast.success(state.message ?? "Added to cart");
      incrementCart(qty);
    } else if (state.success === false) {
      toast.error(state.message ?? "Something went wrong");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  useEffect(() => {
    if (buyState?.success === true && buyState.redirectTo) {
      router.push(buyState.redirectTo);
    } else if (buyState?.success === false) {
      toast.error(buyState.errors ?? "Something went wrong");
    }
  }, [buyState, router]);

  return (
    <div className="grid gap-3 h-fit max-md:mt-4 max-md:px-2 md:py-2 md:pl-2">
      <div className="flex flex-col gap-2">
        <h1 className="font-bold tracking-wide text-3xl uppercase">
          {product.name}
        </h1>
        {hasDiscount ? (
          <div className="flex items-baseline gap-3">
            <span className="font-medium text-xl">
              ₦{discountedPrice.toLocaleString()}
            </span>
            <span className="text-base text-muted-foreground line-through">
              ₦{Number(product.price).toLocaleString()}
            </span>
          </div>
        ) : (
          <div className="font-medium text-xl">
            ₦{Number(product.price).toLocaleString()}
          </div>
        )}
      </div>

      <form className="grid gap-3">
        {/* SizeContainer now receives uniqueSizes derived from variants */}
        <SizeContainer
          guide={product.guide}
          sizes={uniqueSizes}
          setSelectedSize={setSelectedSize}
          selectedSize={selectedSize}
        />

        {/* only render colors for SIZE_COLOR products */}
        {isSizeColor && (
          <ColorContainer
            colors={uniqueColors}
            setSelectedColor={setSelectedColor}
            selectedColor={selectedColor}
          />
        )}

        <div className="grid items-center gap-3">
          <div className="grid grid-cols-[1fr_3fr] gap-4">
            <IncreDecre qty={qty} setQty={setQty} maxQty={availableStock} />
            <AddToCart isPending={isPending} action={action} disabled={!canAddToCart} />
          </div>
          <Button
            className={`h-13 hover:cursor-pointer hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50 ${isBuyPending ? "opacity-50 cursor-not-allowed" : ""}`}
            formAction={buyAction}
            disabled={isBuyPending || !canAddToCart}
          >
            Buy it Now
          </Button>
        </div>
      </form>
      <Description description={product.description} />
    </div>
  );
}