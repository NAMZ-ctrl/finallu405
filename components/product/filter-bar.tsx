// components/product/filter-bar.tsx
"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition, useEffect, useRef } from "react";
import { X, ChevronDown } from "lucide-react";

interface FilterBarProps {
  categories: string[];
  globalMin: number;
  globalMax: number;
  activeFilters: number;
  itemCount: number;
  currentParams: {
    category?: string;
    availability?: string;
    minPrice?: string;
    maxPrice?: string;
  };
}

export default function FilterBar({
  categories,
  globalMin,
  globalMax,
  activeFilters,
  itemCount,
  currentParams,
}: FilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const priceRef = useRef<HTMLDivElement>(null);

  const [priceRange, setPriceRange] = useState<[number, number]>([
    currentParams.minPrice ? Number(currentParams.minPrice) : globalMin,
    currentParams.maxPrice ? Number(currentParams.maxPrice) : globalMax,
  ]);
  const [priceOpen, setPriceOpen] = useState(false);

  useEffect(() => {
    setPriceRange([
      currentParams.minPrice ? Number(currentParams.minPrice) : globalMin,
      currentParams.maxPrice ? Number(currentParams.maxPrice) : globalMax,
    ]);
  }, [currentParams.minPrice, currentParams.maxPrice, globalMin, globalMax]);

  // close price dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (priceRef.current && !priceRef.current.contains(e.target as Node)) {
        setPriceOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`);
      });
    },
    [pathname, router, searchParams],
  );

  const clearAll = () => {
    setPriceRange([globalMin, globalMax]);
    startTransition(() => router.push(pathname));
  };

  const applyPrice = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (priceRange[0] === globalMin) params.delete("minPrice");
    else params.set("minPrice", String(priceRange[0]));
    if (priceRange[1] === globalMax) params.delete("maxPrice");
    else params.set("maxPrice", String(priceRange[1]));
    setPriceOpen(false);
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  };

  const fmt = (n: number) =>
    `₦${n.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

  const priceIsActive =
    currentParams.minPrice !== undefined || currentParams.maxPrice !== undefined;

  // Text-only trigger style — bold label + chevron, no border/pill background.
  const trigger = (active: boolean) =>
    `flex items-center gap-1.5 text-[15px] font-bold text-foreground cursor-pointer select-none
    hover:opacity-70 transition-opacity duration-150
    ${active ? "underline underline-offset-4 decoration-2" : ""}`;

  return (
    <div className="flex flex-col gap-3">
      {/* controls row */}
      <div className="flex flex-wrap items-center gap-6">

        {/* category */}
        <div className="relative">
          <select
            value={currentParams.category ?? ""}
            onChange={(e) => updateParam("category", e.target.value || null)}
            disabled={isPending}
            className={`${trigger(!!currentParams.category)} appearance-none bg-transparent pr-5`}
          >
            <option value="">Category</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 size-4" strokeWidth={2.5} />
        </div>

        {/* availability */}
        <div className="relative">
          <select
            value={currentParams.availability ?? ""}
            onChange={(e) => updateParam("availability", e.target.value || null)}
            disabled={isPending}
            className={`${trigger(!!currentParams.availability)} appearance-none bg-transparent pr-5`}
          >
            <option value="">Availability</option>
            <option value="in_stock">In stock</option>
            <option value="out_of_stock">Out of stock</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 size-4" strokeWidth={2.5} />
        </div>

        {/* price */}
        <div className="relative" ref={priceRef}>
          <button
            type="button"
            onClick={() => setPriceOpen((o) => !o)}
            disabled={isPending}
            className={trigger(priceIsActive)}
          >
            {priceIsActive
              ? `${fmt(priceRange[0])} – ${fmt(priceRange[1])}`
              : "Price"}
            <ChevronDown
              className={`size-4 transition-transform duration-200 ${priceOpen ? "rotate-180" : ""}`}
              strokeWidth={2.5}
            />
          </button>

          {/* price dropdown */}
          <div
            className={`absolute top-full mt-3 left-0 z-30 w-64 bg-background border border-border rounded-2xl shadow-xl p-5
              transition-all duration-200 origin-top-left
              ${priceOpen ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"}`}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-4">
              Price range
            </p>

            <div className="flex justify-between text-sm font-medium mb-4">
              <span>{fmt(priceRange[0])}</span>
              <span>{fmt(priceRange[1])}</span>
            </div>

            <div className="flex flex-col gap-3 mb-5">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-muted-foreground">Min</span>
                <input
                  type="range"
                  min={globalMin}
                  max={globalMax}
                  step={500}
                  value={priceRange[0]}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val <= priceRange[1])
                      setPriceRange([val, priceRange[1]]);
                  }}
                  className="w-full accent-foreground"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-muted-foreground">Max</span>
                <input
                  type="range"
                  min={globalMin}
                  max={globalMax}
                  step={500}
                  value={priceRange[1]}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= priceRange[0])
                      setPriceRange([priceRange[0], val]);
                  }}
                  className="w-full accent-foreground"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPriceRange([globalMin, globalMax])}
                className="flex-1 h-9 rounded-xl border border-border text-xs font-medium hover:bg-muted transition-colors"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={applyPrice}
                className="flex-1 h-9 rounded-xl bg-foreground text-background text-xs font-medium hover:opacity-80 transition-opacity"
              >
                Apply
              </button>
            </div>
          </div>
        </div>

        {/* clear all */}
        {activeFilters > 0 && (
          <button
            type="button"
            onClick={clearAll}
            disabled={isPending}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="size-3.5" />
            Clear
          </button>
        )}

        {/* loading indicator */}
        {isPending && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce [animation-delay:0ms]" />
            <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce [animation-delay:150ms]" />
            <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce [animation-delay:300ms]" />
          </div>
        )}

        {/* item count — pushed to the far right, replaces the old page header */}
        <span className="ml-auto text-sm text-muted-foreground shrink-0">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      {/* active filter chips */}
      {activeFilters > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {currentParams.category && (
            <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-muted text-xs font-medium">
              {currentParams.category.charAt(0).toUpperCase() +
                currentParams.category.slice(1)}
              <button
                type="button"
                onClick={() => updateParam("category", null)}
                className="hover:opacity-60 transition-opacity"
              >
                <X className="size-3" />
              </button>
            </span>
          )}
          {currentParams.availability && (
            <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-muted text-xs font-medium">
              {currentParams.availability === "in_stock"
                ? "In stock"
                : "Out of stock"}
              <button
                type="button"
                onClick={() => updateParam("availability", null)}
                className="hover:opacity-60 transition-opacity"
              >
                <X className="size-3" />
              </button>
            </span>
          )}
          {priceIsActive && (
            <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-muted text-xs font-medium">
              {fmt(priceRange[0])} – {fmt(priceRange[1])}
              <button
                type="button"
                onClick={() => {
                  setPriceRange([globalMin, globalMax]);
                  updateParam("minPrice", null);
                  updateParam("maxPrice", null);
                }}
                className="hover:opacity-60 transition-opacity"
              >
                <X className="size-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}