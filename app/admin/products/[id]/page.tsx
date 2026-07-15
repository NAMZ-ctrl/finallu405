// app/admin/products/[id]/page.tsx
import { getProductById } from "@/actions/products.actions";
import ProductForm from "@/components/admin/product-form"; // adjust to your real path
import { notFound } from "next/navigation";
import { requireAdmin } from "@/libs/auth-guard"

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}



export default async function EditProductPage({ params }: EditProductPageProps) {
  await requireAdmin();
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) notFound();

  return (
    <div>
      <ProductForm type="Update" product={product} productId={product.id} />
    </div>
  );
}