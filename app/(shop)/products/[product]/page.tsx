// app/(shop)/products/[product]/page.tsx
import { getVariantsBySlug, getProductBySlug } from "@/actions/products.actions";
import { notFound } from "next/navigation";
import ProductPageClient from "./product-page-client";

interface Params {
  params: Promise<{ product: string }>;
}

export default async function ProductPage({ params }: Params) {
  const { product: slug } = await params;

  const [singleProduct, variants] = await Promise.all([
    getProductBySlug(slug),
    getVariantsBySlug(slug),
  ]);

  if (!singleProduct) notFound();
  console.log("variant", variants);
  return <ProductPageClient product={singleProduct} variants={variants} />;
}