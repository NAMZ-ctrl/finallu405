"use client";
import type { Product } from "@/app/generated/prisma/client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getDiscountedPrice } from "@/libs/helper";

interface EachProductProps {
  product: Product;
  isOutOfStock?: boolean;
}

export default function EachProduct({
  product,
  isOutOfStock,
}: EachProductProps) {
  const [isNavigating, setIsNavigating] = useState(false);
  const router = useRouter();
  const hasDiscount = product.discount > 0;
  const discountedPrice = getDiscountedPrice(
    Number(product.price),
    product.discount,
  );

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsNavigating(true);
    setTimeout(() => {
      router.push(`/products/${product.slug}`);
    }, 200); // matches the transition duration below
  };

  return (
    <a
      href={`/products/${product.slug}`}
      onClick={handleClick}
      className={`group block w-40 sm:w-50 transition-all duration-200 ease-out
        ${isNavigating ? "scale-95 opacity-70" : "scale-100 opacity-100"}`}
    >
      {/* image */}
      <div className="relative bg-muted w-full aspect-square overflow-hidden rounded-xl">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-2"
          sizes="200px"
        />

        {isOutOfStock && (
          <span
            className="absolute top-3 right-3 bg-neutral-100 text-black text-xs font-semibold px-3 py-1.5 rounded-full
              opacity-0 -translate-y-1 transition-all duration-200 ease-out
              group-hover:opacity-100 group-hover:translate-y-0"
          >
            Sold out
          </span>
        )}
      </div>

      {/* info */}
      <div className="pt-3">
        <p className="text-sm font-bold text-foreground line-clamp-2">
          {product.name.toUpperCase()}
        </p>

        {hasDiscount ? (
          <div className="mt-1">
            <p className="text-sm text-muted-foreground line-through">
              ₦{Number(product.price).toLocaleString()}
            </p>
            <p className="text-sm font-semibold text-foreground">
              ₦{discountedPrice.toLocaleString()}
            </p>
          </div>
        ) : (
          <p className="text-sm text-foreground mt-1">
            ₦{Number(product.price).toLocaleString()}
          </p>
        )}
      </div>
    </a>
  );
}
