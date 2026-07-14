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
    <section className="grid md:grid-cols-[1fr_0.6fr] gap-8 lg:gap-12 px-4 md:px-8 lg:px-12 py-6 min-h-screen">
      {/* desktop slideshow — hidden on mobile since ProductInfo renders it there */}
      <div className="hidden md:block">
        <ProductImage
          images={product.images}
          productName={product.name}
          activeIndex={activeImageIndex}
          onIndexChange={setActiveImageIndex}
        />
      </div>

      <ProductInfo
        product={product}
        variants={variants}
        images={product.images}
        activeImageIndex={activeImageIndex}
        onImageIndexChange={setActiveImageIndex}
      />
    </section>
  );
}