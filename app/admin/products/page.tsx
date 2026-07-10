// app/admin/products/page.tsx
import Link from "next/link";
import { getAllProducts } from "@/actions/products.actions";
import { getSizesBySlug } from "@/actions/products.actions";
import { formatCurrency, formatId } from "@/libs/helper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus } from "lucide-react";
import DeleteProductButton from "./delete-product-button";
import Pagination from "@/components/shared/pagination";

interface AdminProductPageProps {
  searchParams: Promise<{
    page: string;
    query: string;
    category: string;
  }>;
}

export default async function AdminProductPage({ searchParams }: AdminProductPageProps) {
  const searchParamsData = await searchParams;
  const page = Number(searchParamsData.page) || 1;
  const searchText = searchParamsData.query || "";
  const category = searchParamsData.category || "";

  const { products, totalPages } = await getAllProducts({
    page,
    query: searchText,
    category,
  });

  // fetch stock per product in parallel, since sizes live in a separate table
  const productsWithStock = await Promise.all(
    products.map(async (product) => {
      const sizes = await getSizesBySlug(product.slug);
      const stock = sizes.reduce((acc, s) => acc + s.quantity, 0);
      return { ...product, stock };
    }),
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button asChild>
          <Link href="/admin/products/create">
            <Plus className="size-4 mr-1.5" />
            Create Product
          </Link>
        </Button>
      </div>

      <div className="rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {productsWithStock.map((product) => {
              const isOutOfStock = product.stock === 0;

              return (
                <TableRow key={product.id}>
                  <TableCell className="font-mono text-muted-foreground text-xs">
                    {formatId(product.id)}
                  </TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{formatCurrency(product.price)}</TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell>
                    <span className={isOutOfStock ? "text-destructive font-medium" : ""}>
                      {product.stock}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        isOutOfStock
                          ? "bg-destructive/15 text-destructive hover:bg-destructive/15"
                          : "bg-green-500/15 text-green-600 hover:bg-green-500/15"
                      }
                    >
                      {isOutOfStock ? "Out of stock" : "Selling"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/products/${product.id}`}>Edit</Link>
                      </Button>
                      <DeleteProductButton productId={product.id} productName={product.name} />
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}

            {productsWithStock.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                  No products found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && <Pagination page={page} totalPages={totalPages} />}
    </div>
  );
}