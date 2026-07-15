// app/(shop)/products/[product]/product-page-client.tsx
"use client";

import { useState } from "react";
import { Product, Variant } from "@/prisma/app/generated/prisma/client";
import ProductImage from "@/components/product/images-comp/product-image";
import ProductInfo from "@/components/product/detailed-prod/product-info";

interface Props {
  product: Product;
  variants: Variant[];
}

export default function ProductPageClient({ product, variants }: Props) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  return (
    <section className="grid md:grid-cols-[1fr_0.6fr] gap-8 lg:gap-12 items-start">
      {/* image column — no horizontal padding so it can reach the screen edge */}
      <div className="hidden md:block self-start">
        <ProductImage
          images={product.images}
          productName={product.name}
          activeIndex={activeImageIndex}
          onIndexChange={setActiveImageIndex}
        />
      </div>

      {/* description column keeps its own padding */}
      <div className="px-4 md:pr-8 lg:pr-12 md:py-6">
        <ProductInfo
          product={product}
          variants={variants}
          images={product.images}
          activeImageIndex={activeImageIndex}
          onImageIndexChange={setActiveImageIndex}
        />
      </div>
    </section>
  );
}