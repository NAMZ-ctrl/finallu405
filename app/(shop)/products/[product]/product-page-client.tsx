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

export default function ProductPageClient({
  product,
  variants,
}: Props) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  return (
    <section className="mx-auto w-full max-w-[1600px] px-4 pt-8 pb-16 sm:px-6 md:px-8 md:pt-10 lg:px-10 lg:pt-12">
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(320px,0.6fr)] lg:gap-12">
        
        {/* PRODUCT IMAGE */}
        <div className="hidden min-w-0 md:block">
          <ProductImage
            images={product.images}
            productName={product.name}
            activeIndex={activeImageIndex}
            onIndexChange={setActiveImageIndex}
          />
        </div>

        {/* PRODUCT INFORMATION */}
        <div className="min-w-0 px-0 md:pr-4 lg:pr-8">
          <ProductInfo
            product={product}
            variants={variants}
            images={product.images}
            activeImageIndex={activeImageIndex}
            onImageIndexChange={setActiveImageIndex}
          />
        </div>
      </div>
    </section>
  );
}