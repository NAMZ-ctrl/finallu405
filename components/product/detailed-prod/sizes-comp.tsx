"use client";

import { SquareArrowOutUpRight } from "lucide-react";
import React from "react";
import { Variant } from "@/prisma/app/generated/prisma/client";
import SizeGuide from "./size-guide";
import { useModal } from "@/store/modalStore";

interface SizeProp {
  sizes: Variant[]; // unique variants passed from product-info
  setSelectedSize: React.Dispatch<React.SetStateAction<string>>;
  selectedSize: string;
  guide: string;
}

export default function SizeContainer({
  sizes,
  setSelectedSize,
  selectedSize,
  guide,
}: SizeProp) {
  const { handleOpenClick } = useModal();

  return (
    <div className="grid gap-4">
      <button
        type="button"
        onClick={handleOpenClick}
        className="font-bold flex gap-1 items-center w-fit text-sm hover:opacity-70 transition-opacity"
      >
        <span className="uppercase">Size Guide</span>
        <SquareArrowOutUpRight size={13} />
      </button>

      <fieldset className="flex flex-col gap-3">
        <legend className="font-bold">Size</legend>
        <div className="flex flex-wrap gap-2 mt-2">
          {sizes.map((variant) => {
     
            const outOfStock = Number(variant.quantity) <= 0;

            return (
              <div key={`${variant.color ?? "none"}-${variant.size}`}>
                <input
                  type="radio"
                  id={`size-${variant.id}`}
                  name="size"
                  className="hidden"
                  value={variant.size}
                  checked={selectedSize === variant.size}
                  disabled={outOfStock}
                  onChange={(e) => setSelectedSize(e.target.value)}
                />
                <label
                  htmlFor={`size-${variant.id}`}
                  className={`relative border-2 w-14 h-10 rounded-2xl flex items-center justify-center p-2 transition-colors duration-200 text-sm font-medium
                    ${
                      outOfStock
                        ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                        : selectedSize === variant.size
                          ? "bg-black text-white border-black hover:cursor-pointer"
                          : "bg-white text-black border-gray-200 hover:border-gray-400 hover:cursor-pointer"
                    }`}
                >
                  {variant.size}
                  {outOfStock && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-[85%] h-[1.5px] bg-gray-400 rotate-[-8deg]" />
                    </span>
                  )}
                </label>
              </div>
            );
          })}
        </div>
      </fieldset>

      <SizeGuide guide={guide} />
    </div>
  );
}