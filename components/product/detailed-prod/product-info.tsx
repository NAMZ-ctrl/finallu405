"use client";

import { Button } from "@/components/ui/button";
import SizeContainer from "./sizes-comp";
import { toast } from "sonner";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DeliveryInfo from "./delivery-info";
import IncreDecre from "./incre-decre";
import Description from "./description";
import AddToCart from "@/components/product/add-to-cart";
import { addToCart } from "@/actions/cart.action";
import { useActionState } from "react";
import { Product, Variant } from "@/prisma/app/generated/prisma/client";
import ColorContainer from "./color-comp";
import { buyNow } from "@/actions/buy.action";
import { useCartStore } from "@/store/cart-store";
import { getDiscountedPrice } from "@/libs/helper";
import ProductImage from "@/components/product/images-comp/product-image";

interface ProductProp {
  product: Product;
  variants: Variant[];
  images: string[];
  activeImageIndex: number;
  onImageIndexChange: (index: number) => void;
}

const LOW_STOCK_THRESHOLD = 5;

export default function ProductInfo({
  product,
  variants,
  images,
  activeImageIndex,
  onImageIndexChange,
}: ProductProp) {
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);
  const incrementCart = useCartStore((s) => s.increment);

  const isSizeColor = product.productType === "SIZE_COLOR";
  const hasDiscount = product.discount > 0;
  const discountedPrice = getDiscountedPrice(
    Number(product.price),
    product.discount,
  );

  // Sizes are ALWAYS color-independent: a size is only disabled if it has
  // 0 stock across every color. Selecting a color never disables a size —
  // it only affects whether that specific size+color combo can be added to cart.
  const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

  function getSizeRank(size: string): number {
    const index = SIZE_ORDER.indexOf(size.toUpperCase());
    return index === -1 ? SIZE_ORDER.length : index; // unknown sizes sort last, not first
  }

  const uniqueSizes = useMemo(() => {
    const sizeMap = new Map<string, Variant>();

    variants.forEach((v) => {
      if (!v.size) return;

      const existing = sizeMap.get(v.size);
      if (!existing || Number(v.quantity) > Number(existing.quantity)) {
        sizeMap.set(v.size, v);
      }
    });

    return [...sizeMap.values()].sort(
      (a, b) => getSizeRank(a.size) - getSizeRank(b.size),
    );
  }, [variants]);
  const uniqueColors = isSizeColor
    ? [
        ...new Map(
          variants.filter((v) => v.color).map((v) => [v.color, v]),
        ).values(),
      ]
    : [];

  const selectedVariant = variants.find((v) =>
    isSizeColor
      ? v.size === selectedSize && v.color === selectedColor
      : v.size === selectedSize,
  );
  const availableStock = selectedVariant
    ? Number(selectedVariant.quantity)
    : undefined;

  const isLowStock =
    availableStock !== undefined &&
    availableStock > 0 &&
    availableStock <= LOW_STOCK_THRESHOLD;

  // A specific size+color combo can be genuinely out of stock even though
  // the size itself isn't disabled (since another color has that size in stock).
  const isSelectedComboOutOfStock =
    isSizeColor &&
    !!selectedSize &&
    !!selectedColor &&
    selectedVariant !== undefined &&
    availableStock === 0;

  const canAddToCart = isSizeColor
    ? !!selectedSize &&
      !!selectedColor &&
      availableStock !== undefined &&
      availableStock > 0 &&
      qty <= availableStock
    : !!selectedSize &&
      availableStock !== undefined &&
      availableStock > 0 &&
      qty <= availableStock;

  useEffect(() => {
    setQty(1);
  }, [selectedSize, selectedColor]);

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    const colorVariant = uniqueColors.find((v) => v.color === color);
    if (colorVariant && colorVariant.image.length > 0) {
      const imageIndex = images.findIndex(
        (img) => img === colorVariant.image[0],
      );
      if (imageIndex !== -1) onImageIndexChange(imageIndex);
    }
  };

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
      if (typeof state.availableQty === "number") {
        setQty(Math.max(state.availableQty, 1));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  useEffect(() => {
    if (buyState?.success === true && buyState.redirectTo) {
      router.push(buyState.redirectTo);
    } else if (buyState?.success === false) {
      toast.error(buyState.errors ?? "Something went wrong");
      if (typeof buyState.availableQty === "number") {
        setQty(Math.max(buyState.availableQty, 1));
      }
    }
  }, [buyState, router]);

  return (
    <div className="grid gap-3 h-fit max-md:mt-4 max-md:px-2 md:py-2 md:pl-2">
      <div className="md:hidden">
        <ProductImage
          images={images}
          productName={product.name}
          activeIndex={activeImageIndex}
          onIndexChange={onImageIndexChange}
        />
      </div>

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

        {isLowStock && (
          <p className="text-sm font-medium text-destructive">
            Only {availableStock} left in stock — order soon
          </p>
        )}

        {isSelectedComboOutOfStock && (
          <p className="text-sm font-medium text-destructive">
            This size is out of stock in {selectedColor.toLowerCase()}
          </p>
        )}
      </div>

      <form className="grid gap-3">
        <SizeContainer
          guide={product.guide}
          sizes={uniqueSizes}
          setSelectedSize={setSelectedSize}
          selectedSize={selectedSize}
        />

        {isSizeColor && (
          <ColorContainer
            colors={uniqueColors}
            setSelectedColor={handleColorSelect}
            selectedColor={selectedColor}
          />
        )}

        <div className="grid items-center gap-3">
          <div className="grid grid-cols-[1fr_3fr] gap-4">
            <IncreDecre qty={qty} setQty={setQty} />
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
      <DeliveryInfo deliveryInfo={product.deliveryInfo} />
    </div>
  );
}
