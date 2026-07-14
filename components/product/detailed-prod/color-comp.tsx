"use client";

import { Variant } from "@/prisma/app/generated/prisma/client";

interface ColorTypes {
  colors: Variant[];
  selectedColor: string;
  setSelectedColor: (color: string) => void; // ← changed from Dispatch<SetStateAction<string>>
}

export default function ColorContainer({
  colors,
  selectedColor,
  setSelectedColor,
}: ColorTypes) {
  return (
    <fieldset>
      <legend className="font-bold">Colors</legend>
      <div className="flex gap-3 mt-3">
        {colors.map((variant, index) => {
          const colorName = variant.color ?? "";
          const hexCode = variant.hexCode ?? "#000000";

          return (
            <div key={index}>
              <input
                type="radio"
                id={colorName}
                name="color"
                value={colorName}
                checked={selectedColor === colorName}
                className="hidden"
                onChange={(e) => setSelectedColor(e.target.value)}
              />
              <label
                htmlFor={colorName}
                title={colorName}
                className={`size-10 block rounded-full transition-transform duration-300 ease-in hover:cursor-pointer
                  ${selectedColor === colorName ? "scale-[1.2] ring-2 ring-offset-2 ring-foreground" : "scale-[1]"}`}
                style={{ backgroundColor: hexCode }}
              />
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}