"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Package, Receipt, Loader } from "lucide-react";
import { searchAdmin } from "@/actions/admin-search.action";
import { formatCurrency } from "@/libs/helper";

interface SearchResults {
  orders: { id: string; guestEmail: string; totalPrice: number; status: string }[];
  products: { id: string; name: string; slug: string; price: number; images: string[] }[];
}

export default function AdminSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [results, setResults] = useState<SearchResults>({ orders: [], products: [] });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ orders: [], products: [] });
      return;
    }

    setIsPending(true);
    const timeout = setTimeout(async () => {
      const res = await searchAdmin(query);
      setResults(res);
      setIsPending(false);
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hasResults = results.orders.length > 0 || results.products.length > 0;

  return (
    <div ref={containerRef} className="relative hidden sm:block">
      <div className="flex items-center gap-2 border border-border rounded-md px-2.5 py-1.5 text-xs w-40 focus-within:border-foreground transition-colors">
        <Search className="size-3.5 text-muted-foreground shrink-0" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search..."
          className="bg-transparent outline-none w-full text-foreground placeholder:text-muted-foreground"
        />
        {isPending && <Loader className="size-3 animate-spin text-muted-foreground shrink-0" />}
      </div>

      {open && query.trim() && (
        <div className="absolute top-full mt-2 right-0 w-80 bg-background border border-border rounded-lg shadow-lg py-2 max-h-96 overflow-y-auto z-50">
          {!hasResults && !isPending && (
            <p className="text-xs text-muted-foreground px-3 py-4 text-center">No results found</p>
          )}

          {results.orders.length > 0 && (
            <div className="mb-1">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold px-3 py-1.5">
                Orders
              </p>
              {results.orders.map((order) => (
                <button
                  key={order.id}
                  onClick={() => {
                    router.push(`/admin/orders/${order.id}`);
                    setOpen(false);
                    setQuery("");
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-muted transition-colors text-left"
                >
                  <Receipt className="size-3.5 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{order.guestEmail}</p>
                    <p className="text-[10px] text-muted-foreground">
                      #{order.id.slice(0, 8).toUpperCase()} · {formatCurrency(order.totalPrice)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.products.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold px-3 py-1.5">
                Products
              </p>
              {results.products.map((product) => (
                <button
                  key={product.id}
                  onClick={() => {
                    router.push(`/admin/products/${product.id}`);
                    setOpen(false);
                    setQuery("");
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-muted transition-colors text-left"
                >
                  <Package className="size-3.5 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{product.name}</p>
                    <p className="text-[10px] text-muted-foreground">{formatCurrency(product.price)}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}