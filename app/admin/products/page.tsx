import Link from "next/link";
import { getAllProducts, getVariantsBySlug } from "@/actions/products.actions";
import { formatCurrency, formatId } from "@/libs/helper";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Pagination from "@/components/shared/pagination";
import { requireAdmin } from "@/libs/auth-guard";
import DraggableProductsTable from "./draggable-products-table";

interface AdminProductPageProps {
  searchParams: Promise<{
    page: string;
    query: string;
    category: string;
  }>;
}

export default async function AdminProductPage({
  searchParams,
}: AdminProductPageProps) {
  await requireAdmin();
  const searchParamsData = await searchParams;
  const page = Number(searchParamsData.page) || 1;
  const searchText = searchParamsData.query || "";
  const category = searchParamsData.category || "";

  const { products, totalPages } = await getAllProducts({
    page,
    query: searchText,
    category,
  });

  const productsWithStock = await Promise.all(
    products.map(async (product) => {
      const variants = await getVariantsBySlug(product.slug);
      const stock = variants.reduce((acc, v) => acc + v.quantity, 0);
      return {
        id: product.id,
        name: product.name,
        price: product.price,
        category: product.category,
        stock,
      };
    }),
  );

  return (
    <div className="p-4 sm:p-6 space-y-6 w-full min-w-0">
      <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button asChild className="sm:w-auto shrink-0">
          <Link href="/admin/products/create">
            <Plus className="size-4 mr-1.5" />
            Create Product
          </Link>
        </Button>
      </div>

      <DraggableProductsTable initialProducts={productsWithStock} />

      {totalPages > 1 && <Pagination page={page} totalPages={totalPages} />}
    </div>
  );
}