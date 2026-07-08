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

interface ProductProp {
  product: Product;
  sizes: Size[];
  colors: Color[];
}
export default function ProductInfo({ product, sizes, colors }: ProductProp) {
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");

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
    } else if (state.success === false) {
      toast.error(state.message ?? "Something went wrong");
    }
  }, [state]);

  // NEW: handle buyNow result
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
          <div className="font-medium text-xl">
            <span>&#x20A6;</span>
            {product?.price}NGN
          </div>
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
              <IncreDecre />
              <AddToCart isPending={isPending} action={action} />
            </div>
            <Button
              className={`h-13 hover:cursor-pointer hover:opacity-80 ${isBuyPending ? "opacity-50 cursor-not-allowed" : ""}`}
              formAction={buyAction}
              disabled={isBuyPending}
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