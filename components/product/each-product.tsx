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
    }, 200);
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
          className={`object-cover transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-2
            ${isOutOfStock ? "opacity-60" : ""}`}
          sizes="200px"
        />

        {isOutOfStock && (
          <span className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-black text-[10px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
            Sold out
          </span>
        )}
      </div>

      {/* info */}
      <div className="pt-3">
        <p
          className={`text-sm font-bold line-clamp-2 ${
            isOutOfStock ? "text-muted-foreground" : "text-foreground"
          }`}
        >
          {product.name.toUpperCase()}
        </p>

        {hasDiscount ? (
          <div className="mt-1">
            <p className="text-sm text-muted-foreground line-through">
              ₦{Number(product.price).toLocaleString()}
            </p>
            <p
              className={`text-sm font-semibold ${
                isOutOfStock ? "text-muted-foreground" : "text-foreground"
              }`}
            >
              ₦{discountedPrice.toLocaleString()}
            </p>
          </div>
        ) : (
          <p
            className={`text-sm mt-1 ${
              isOutOfStock ? "text-muted-foreground" : "text-foreground"
            }`}
          >
            ₦{Number(product.price).toLocaleString()}
          </p>
        )}
      </div>
    </a>
  );
}
