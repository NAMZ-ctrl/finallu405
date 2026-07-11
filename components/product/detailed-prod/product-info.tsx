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
import { Product } from "@/app/generated/prisma/client";
import { Color, Size } from "@/prisma/app/generated/prisma/client";
import ColorContainer from "./color-comp";
import { buyNow } from "@/actions/buy.action";
import { useCartStore } from "@/store/cart-store";
import { getDiscountedPrice } from "@/libs/helper";

interface ProductProp {
  product: Product;
  sizes: Size[];
  colors: Color[];
}
export default function ProductInfo({ product, sizes, colors }: ProductProp) {
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);
  const incrementCart = useCartStore((s) => s.increment);

  const hasDiscount = product.discount > 0;
  const discountedPrice = getDiscountedPrice(
    Number(product.price),
    product.discount,
  );

  // stock for whichever size is currently selected
  const selectedSizeData = sizes.find((s) => s.name === selectedSize);
  const availableStock = selectedSizeData
    ? Number(selectedSizeData.quantity)
    : undefined;

  // must have a size picked, that size must be in stock, and qty can't exceed it
  const canAddToCart =
    !!selectedSize &&
    availableStock !== undefined &&
    availableStock > 0 &&
    qty <= availableStock;

  // reset qty to 1 whenever size changes, so a qty chosen for one size
  // doesn't silently carry over and exceed a smaller stock count
  useEffect(() => {
    setQty(1);
  }, [selectedSize]);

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
    <>
      <div className="grid gap-3 h-fit max-md:mt-4 max-md:px-2 md:py-2 md:pl-2">
        <div className="flex flex-col gap-2">
          <h1 className="font-bold tracking-wide text-3xl uppercase p-0">
            {product?.name}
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
              <span>&#x20A6;</span>
              {product?.price}NGN
            </div>
          )}
        </div>

        <form className="grid gap-3">
          <SizeContainer
            guide={product.guide}
            sizes={sizes}
            setSelectedSize={setSelectedSize}
            selectedSize={selectedSize}
          />
          <ColorContainer
            colors={colors}
            setSelectedColor={setSelectedColor}
            selectedColor={selectedColor}
          />
          <div className="grid items-center gap-3">
            <div className="grid grid-cols-[1fr_3fr] gap-4">
              <IncreDecre qty={qty} setQty={setQty} maxQty={availableStock} />
              <AddToCart
                isPending={isPending}
                action={action}
                disabled={!canAddToCart}
              />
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
    </>
  );
}
