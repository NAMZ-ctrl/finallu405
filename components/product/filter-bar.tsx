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
  const categoryRef = useRef<HTMLDivElement>(null);
  const availabilityRef = useRef<HTMLDivElement>(null);

  const [priceRange, setPriceRange] = useState<[number, number]>([
    currentParams.minPrice ? Number(currentParams.minPrice) : globalMin,
    currentParams.maxPrice ? Number(currentParams.maxPrice) : globalMax,
  ]);
  const [priceOpen, setPriceOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [availabilityOpen, setAvailabilityOpen] = useState(false);

  useEffect(() => {
    setPriceRange([
      currentParams.minPrice ? Number(currentParams.minPrice) : globalMin,
      currentParams.maxPrice ? Number(currentParams.maxPrice) : globalMax,
    ]);
  }, [currentParams.minPrice, currentParams.maxPrice, globalMin, globalMax]);

  // close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (priceRef.current && !priceRef.current.contains(e.target as Node)) {
        setPriceOpen(false);
      }
      if (categoryRef.current && !categoryRef.current.contains(e.target as Node)) {
        setCategoryOpen(false);
      }
      if (availabilityRef.current && !availabilityRef.current.contains(e.target as Node)) {
        setAvailabilityOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // close dropdowns on escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setPriceOpen(false);
        setCategoryOpen(false);
        setAvailabilityOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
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

  const trigger = (active: boolean) =>
    `flex items-center gap-1.5 text-[15px] font-bold text-foreground cursor-pointer select-none
    hover:opacity-70 transition-opacity duration-150
    ${active ? "underline underline-offset-4 decoration-2" : ""}`;

  // Dropdown wrapper with animation
  const DropdownWrapper = ({ 
    children, 
    isOpen 
  }: { 
    children: React.ReactNode; 
    isOpen: boolean;
  }) => (
    <div
      className={`absolute top-full mt-2 z-30 w-56 sm:w-64 bg-background border border-border rounded-xl shadow-xl p-4
        transition-all duration-200 ease-out origin-top-left
        ${isOpen 
          ? "opacity-100 scale-100 translate-y-0 pointer-events-auto" 
          : "opacity-0 scale-95 -translate-y-2 pointer-events-none"}`}
    >
      {children}
    </div>
  );

  return (
    <div className="flex flex-col gap-3 w-full overflow-visible">
      {/* controls row */}
      <div className="flex flex-wrap items-center gap-4 sm:gap-6 w-full">
        {/* category - custom dropdown */}
        <div className="relative" ref={categoryRef}>
          <button
            type="button"
            onClick={() => setCategoryOpen(!categoryOpen)}
            disabled={isPending}
            className={trigger(!!currentParams.category)}
          >
            {currentParams.category 
              ? currentParams.category.charAt(0).toUpperCase() + currentParams.category.slice(1)
              : "Category"}
            <ChevronDown
              className={`size-4 transition-transform duration-200 ${categoryOpen ? "rotate-180" : ""}`}
              strokeWidth={2.5}
            />
          </button>

          <DropdownWrapper isOpen={categoryOpen}>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  updateParam("category", null);
                  setCategoryOpen(false);
                }}
                className={`text-left px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors ${
                  !currentParams.category ? "bg-muted font-medium" : ""
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    updateParam("category", cat);
                    setCategoryOpen(false);
                  }}
                  className={`text-left px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors ${
                    currentParams.category === cat ? "bg-muted font-medium" : ""
                  }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </DropdownWrapper>
        </div>

        {/* availability - custom dropdown */}
        <div className="relative" ref={availabilityRef}>
          <button
            type="button"
            onClick={() => setAvailabilityOpen(!availabilityOpen)}
            disabled={isPending}
            className={trigger(!!currentParams.availability)}
          >
            {currentParams.availability === "in_stock" 
              ? "In stock" 
              : currentParams.availability === "out_of_stock"
              ? "Out of stock"
              : "Availability"}
            <ChevronDown
              className={`size-4 transition-transform duration-200 ${availabilityOpen ? "rotate-180" : ""}`}
              strokeWidth={2.5}
            />
          </button>

          <DropdownWrapper isOpen={availabilityOpen}>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  updateParam("availability", null);
                  setAvailabilityOpen(false);
                }}
                className={`text-left px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors ${
                  !currentParams.availability ? "bg-muted font-medium" : ""
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => {
                  updateParam("availability", "in_stock");
                  setAvailabilityOpen(false);
                }}
                className={`text-left px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors ${
                  currentParams.availability === "in_stock" ? "bg-muted font-medium" : ""
                }`}
              >
                In Stock
              </button>
              <button
                type="button"
                onClick={() => {
                  updateParam("availability", "out_of_stock");
                  setAvailabilityOpen(false);
                }}
                className={`text-left px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors ${
                  currentParams.availability === "out_of_stock" ? "bg-muted font-medium" : ""
                }`}
              >
                Out of Stock
              </button>
            </div>
          </DropdownWrapper>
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
            className={`absolute top-full mt-2 z-30 w-56 sm:w-64 bg-background border border-border rounded-xl shadow-xl p-4
              transition-all duration-200 ease-out origin-top-left
              ${priceOpen 
                ? "opacity-100 scale-100 translate-y-0 pointer-events-auto" 
                : "opacity-0 scale-95 -translate-y-2 pointer-events-none"}`}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              Price range
            </p>

            <div className="flex justify-between text-sm font-medium mb-3">
              <span>{fmt(priceRange[0])}</span>
              <span>{fmt(priceRange[1])}</span>
            </div>

            <div className="flex flex-col gap-3 mb-4">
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
                className="flex-1 h-9 rounded-lg border border-border text-xs font-medium hover:bg-muted transition-colors"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={applyPrice}
                className="flex-1 h-9 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-80 transition-opacity"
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

        {/* item count */}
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