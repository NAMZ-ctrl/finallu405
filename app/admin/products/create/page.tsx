// app/admin/products/create/page.tsx
import ProductForm from "@/components/admin/product-form"; // adjust path to wherever you saved ProductForm
import { requireAdmin } from "@/libs/auth-guard"
export default async function CreateProductPage() {
  await requireAdmin();
  
  return (
    <div>
      <ProductForm type="Create" />
    </div>
  );
}