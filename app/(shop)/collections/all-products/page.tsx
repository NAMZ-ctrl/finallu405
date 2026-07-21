import { getFilteredProducts, getProductCategories } from "@/actions/products.actions";
import EachProduct from "@/components/product/each-product";
import FilterBar from "@/components/product/filter-bar";
import Link from "next/link";

interface SearchParams {
  category?: string;
  availability?: string;
  minPrice?: string;
  maxPrice?: string;
}

interface AllProductsPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AllProductsPage({
  searchParams,
}: AllProductsPageProps) {
  const params = await searchParams;

  const [allProducts, categories] = await Promise.all([
    getFilteredProducts({
      category: params.category,
      availability: params.availability,
      minPrice: params.minPrice ? Number(params.minPrice) : undefined,
      maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    }),
    getProductCategories(),
  ]);

  const allPrices = await getFilteredProducts({}).then((p) =>
    p.map((product) => Number(product.price)),
  );
  const globalMin = allPrices.length ? Math.floor(Math.min(...allPrices)) : 0;
  const globalMax = allPrices.length
    ? Math.ceil(Math.max(...allPrices))
    : 1000000;

  const activeFilters = [
    params.category,
    params.availability,
    params.minPrice,
    params.maxPrice,
  ].filter(Boolean).length;

  return (
    <section className="min-h-dvh sm:min-h-0 px-4 py-8 max-w-screen-xl mx-auto">
      <div className="flex items-baseline justify-between mb-6">
        <h1 className="text-xl font-semibold tracking-tight">All products</h1>
        <span className="text-sm text-muted-foreground">
          {allProducts.length}{" "}
          {allProducts.length === 1 ? "product" : "products"}
        </span>
      </div>

      <FilterBar
        categories={categories}
        globalMin={globalMin}
        globalMax={globalMax}
        activeFilters={activeFilters}
        currentParams={params}
      />

      {allProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
          <p className="text-muted-foreground">
            No products match your filters.
          </p>
          <Link
            href="/collections/all-products"
            className="text-sm underline underline-offset-4 hover:opacity-70 transition-opacity"
          >
            Clear all filters
          </Link>
        </div>
      ) : (
        <div className="flex flex-wrap gap-4 mt-6">
          {allProducts.map((product) => {
            // product comes back with variants included from getFilteredProducts
            const variants = (product as any).variants ?? [];
            const isOutOfStock =
              variants.length === 0 ||
              variants.every((v: any) => v.quantity <= 0);

            return (
              <EachProduct
                key={product.id}
                product={product}
                isOutOfStock={isOutOfStock}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}