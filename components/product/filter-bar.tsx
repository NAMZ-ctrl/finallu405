"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition, useEffect, useRef } from "react";
import { X, SlidersHorizontal, ChevronDown } from "lucide-react";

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
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isPriceDropdownOpen, setIsPriceDropdownOpen] = useState(false);
  const priceRef = useRef<HTMLDivElement>(null);
  
  // Local state for price inputs
  const [minInput, setMinInput] = useState(currentParams.minPrice ?? "");
  const [maxInput, setMaxInput] = useState(currentParams.maxPrice ?? "");

  // Sync local state with URL params
  useEffect(() => {
    setMinInput(currentParams.minPrice ?? "");
    setMaxInput(currentParams.maxPrice ?? "");
  }, [currentParams.minPrice, currentParams.maxPrice]);

  // Close price dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (priceRef.current && !priceRef.current.contains(e.target as Node)) {
        setIsPriceDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Mobile filter body scroll lock
  useEffect(() => {
    if (isMobileFilterOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isMobileFilterOpen]);

  // Escape key handlers
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsMobileFilterOpen(false);
        setIsPriceDropdownOpen(false);
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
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

  const applyPrice = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    const minVal = minInput ? Number(minInput) : null;
    const maxVal = maxInput ? Number(maxInput) : null;

    // Validate: min should not exceed max
    if (minVal !== null && maxVal !== null && minVal > maxVal) {
      return;
    }

    if (minVal !== null) {
      params.set("minPrice", String(minVal));
    } else {
      params.delete("minPrice");
    }

    if (maxVal !== null) {
      params.set("maxPrice", String(maxVal));
    } else {
      params.delete("maxPrice");
    }

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
    setIsPriceDropdownOpen(false);
    setIsMobileFilterOpen(false);
  }, [minInput, maxInput, pathname, router, searchParams]);

  const clearAll = useCallback(() => {
    setMinInput("");
    setMaxInput("");
    startTransition(() => router.push(pathname));
    setIsMobileFilterOpen(false);
    setIsPriceDropdownOpen(false);
  }, [pathname, router]);

  const fmt = (n: number) =>
    `₦${n.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

  const priceIsActive = !!(currentParams.minPrice || currentParams.maxPrice);

  return (
    <div className="w-full">
      {/* ── top bar ── */}
      <div className="flex items-center justify-between gap-3">

        {/* left: item count */}
        <span className="text-sm text-muted-foreground">
          {itemCount} {itemCount === 1 ? "product" : "products"}
        </span>

        {/* right: desktop filters + mobile button */}
        <div className="flex items-center gap-5">

          {/* ── desktop filters ── */}
          <div className="hidden md:flex items-center gap-4">

            {/* Category Dropdown */}
            <div className="relative">
              <select
                value={currentParams.category ?? ""}
                onChange={(e) => updateParam("category", e.target.value || null)}
                disabled={isPending}
                className={`text-sm font-medium bg-transparent outline-none cursor-pointer appearance-none pr-6
                  hover:opacity-60 transition-opacity
                  ${currentParams.category ? "text-foreground" : "text-muted-foreground"}`}
              >
                <option value="">Category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" strokeWidth={2} />
            </div>

            {/* Availability Dropdown */}
            <div className="relative">
              <select
                value={currentParams.availability ?? ""}
                onChange={(e) => updateParam("availability", e.target.value || null)}
                disabled={isPending}
                className={`text-sm font-medium bg-transparent outline-none cursor-pointer appearance-none pr-6
                  hover:opacity-60 transition-opacity
                  ${currentParams.availability ? "text-foreground" : "text-muted-foreground"}`}
              >
                <option value="">Availability</option>
                <option value="in_stock">In stock</option>
                <option value="out_of_stock">Out of stock</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" strokeWidth={2} />
            </div>

            {/* Price Dropdown */}
            <div className="relative" ref={priceRef}>
              <button
                type="button"
                onClick={() => setIsPriceDropdownOpen(!isPriceDropdownOpen)}
                disabled={isPending}
                className={`flex items-center gap-1.5 text-sm font-medium hover:opacity-60 transition-opacity
                  ${priceIsActive ? "text-foreground" : "text-muted-foreground"}`}
              >
                {priceIsActive 
                  ? `${currentParams.minPrice ? fmt(Number(currentParams.minPrice)) : fmt(globalMin)} – ${currentParams.maxPrice ? fmt(Number(currentParams.maxPrice)) : fmt(globalMax)}`
                  : "Price"
                }
                <ChevronDown className={`size-3.5 transition-transform duration-200 ${isPriceDropdownOpen ? "rotate-180" : ""}`} strokeWidth={2} />
              </button>

              {/* Price Dropdown Content */}
              {isPriceDropdownOpen && (
                <div className="absolute top-full right-0 mt-2 w-64 bg-background border border-border rounded-xl shadow-xl p-4 z-30">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
                    Price range
                  </p>
                  
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex-1">
                      <p className="text-[10px] text-muted-foreground mb-1">Min</p>
                      <div className="flex items-center gap-1 border border-border rounded-lg px-3 py-2">
                        <span className="text-xs text-muted-foreground">₦</span>
                        <input
                          type="number"
                          value={minInput}
                          onChange={(e) => setMinInput(e.target.value)}
                          placeholder="0"
                          className="w-full text-sm bg-transparent outline-none"
                          min={0}
                        />
                      </div>
                    </div>
                    <span className="text-muted-foreground text-sm">–</span>
                    <div className="flex-1">
                      <p className="text-[10px] text-muted-foreground mb-1">Max</p>
                      <div className="flex items-center gap-1 border border-border rounded-lg px-3 py-2">
                        <span className="text-xs text-muted-foreground">₦</span>
                        <input
                          type="number"
                          value={maxInput}
                          onChange={(e) => setMaxInput(e.target.value)}
                          placeholder={globalMax.toLocaleString()}
                          className="w-full text-sm bg-transparent outline-none"
                          min={0}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                    <span>Min: {globalMin.toLocaleString()}</span>
                    <span>Max: {globalMax.toLocaleString()}</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMinInput("");
                        setMaxInput("");
                      }}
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
              )}
            </div>

            {/* Clear all - desktop */}
            {activeFilters > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="size-3" />
                Clear
              </button>
            )}
          </div>

          {/* ── mobile filter button ── */}
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            className="md:hidden flex items-center gap-2 text-sm font-medium"
          >
            <SlidersHorizontal className="size-4" />
            Filter
            {activeFilters > 0 && (
              <span className="size-4 rounded-full bg-foreground text-background text-[10px] font-bold flex items-center justify-center">
                {activeFilters}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── active chips — desktop ── */}
      {activeFilters > 0 && (
        <div className="hidden md:flex flex-wrap gap-2 mt-3">
          {currentParams.category && (
            <Chip
              label={currentParams.category.charAt(0).toUpperCase() + currentParams.category.slice(1)}
              onRemove={() => updateParam("category", null)}
            />
          )}
          {currentParams.availability && (
            <Chip
              label={currentParams.availability === "in_stock" ? "In stock" : "Out of stock"}
              onRemove={() => updateParam("availability", null)}
            />
          )}
          {priceIsActive && (
            <Chip
              label={`${currentParams.minPrice ? fmt(Number(currentParams.minPrice)) : fmt(globalMin)} – ${currentParams.maxPrice ? fmt(Number(currentParams.maxPrice)) : fmt(globalMax)}`}
              onRemove={() => {
                setMinInput("");
                setMaxInput("");
                const params = new URLSearchParams(searchParams.toString());
                params.delete("minPrice");
                params.delete("maxPrice");
                startTransition(() => router.push(`${pathname}?${params.toString()}`));
              }}
            />
          )}
        </div>
      )}

      {/* pending dots */}
      {isPending && (
        <div className="flex items-center gap-1 mt-2">
          <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce [animation-delay:0ms]" />
          <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce [animation-delay:150ms]" />
          <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce [animation-delay:300ms]" />
        </div>
      )}

      {/* ── mobile filter drawer ── */}
      <div
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 md:hidden
          ${isMobileFilterOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={() => setIsMobileFilterOpen(false)}
      />

      <div
        className={`fixed top-0 right-0 h-dvh w-[85%] max-w-sm bg-background z-50 shadow-2xl
          flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] md:hidden
          ${isMobileFilterOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* drawer header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <span className="text-sm font-semibold">Filters</span>
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(false)}
            className="p-1.5 rounded-md hover:bg-muted transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* drawer content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-8">

          {/* category */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
              Category
            </p>
            <div className="flex flex-wrap gap-2">
              <FilterChip
                label="All"
                active={!currentParams.category}
                onClick={() => updateParam("category", null)}
              />
              {categories.map((cat) => (
                <FilterChip
                  key={cat}
                  label={cat.charAt(0).toUpperCase() + cat.slice(1)}
                  active={currentParams.category === cat}
                  onClick={() => updateParam("category", cat)}
                />
              ))}
            </div>
          </div>

          {/* availability */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
              Availability
            </p>
            <div className="flex flex-wrap gap-2">
              <FilterChip
                label="All"
                active={!currentParams.availability}
                onClick={() => updateParam("availability", null)}
              />
              <FilterChip
                label="In stock"
                active={currentParams.availability === "in_stock"}
                onClick={() => updateParam("availability", "in_stock")}
              />
              <FilterChip
                label="Out of stock"
                active={currentParams.availability === "out_of_stock"}
                onClick={() => updateParam("availability", "out_of_stock")}
              />
            </div>
          </div>

          {/* price */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
              Price range
            </p>
            <div className="flex items-center gap-3">
              <div className="flex-1 border border-border rounded-xl px-3 py-2.5">
                <p className="text-[10px] text-muted-foreground mb-0.5">Min</p>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">₦</span>
                  <input
                    type="number"
                    value={minInput}
                    onChange={(e) => setMinInput(e.target.value)}
                    placeholder="0"
                    className="w-full text-sm bg-transparent outline-none"
                    min={0}
                  />
                </div>
              </div>
              <span className="text-muted-foreground">–</span>
              <div className="flex-1 border border-border rounded-xl px-3 py-2.5">
                <p className="text-[10px] text-muted-foreground mb-0.5">Max</p>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">₦</span>
                  <input
                    type="number"
                    value={maxInput}
                    onChange={(e) => setMaxInput(e.target.value)}
                    placeholder={globalMax.toLocaleString()}
                    className="w-full text-sm bg-transparent outline-none"
                    min={0}
                  />
                </div>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground mt-2">
              Prices up to {fmt(globalMax)}
            </p>
          </div>
        </div>

        {/* drawer footer */}
        <div className="px-5 py-4 border-t border-border shrink-0 flex gap-3">
          <button
            type="button"
            onClick={clearAll}
            className="flex-1 h-11 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={applyPrice}
            className="flex-1 h-11 rounded-xl bg-foreground text-background text-sm font-medium hover:opacity-80 transition-opacity"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}

// ── helper components ──

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-muted text-xs font-medium">
      {label}
      <button
        type="button"
        onClick={onRemove}
        className="hover:opacity-60 transition-opacity"
      >
        <X className="size-3" />
      </button>
    </span>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors
        ${active
          ? "bg-foreground text-background"
          : "bg-muted text-foreground hover:bg-muted/70"
        }`}
    >
      {label}
    </button>
  );
}