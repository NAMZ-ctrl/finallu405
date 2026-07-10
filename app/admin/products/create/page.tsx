// app/admin/products/create/page.tsx
import ProductForm from "@/components/admin/product-form"; // adjust path to wherever you saved ProductForm

export default async function CreateProductPage() {
  return (
    <div>
      <ProductForm type="Create" />
    </div>
  );
}