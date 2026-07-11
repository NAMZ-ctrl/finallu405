"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { splitDescription } from "@/libs/helper";

export default function Description({ description }: { description: string }) {
  const [open, setOpen] = useState(false);
  const splittedDescription = splitDescription(description);

  return (
    <div className="border-t border-gray-200 pt-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between font-bold text-sm uppercase hover:opacity-70 transition-opacity duration-200"
      >
        <span>Description</span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-300 ease-out ${open ? "rotate-180" : "rotate-0"}`}
        />
      </button>

      <div
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <ul className="list-disc pl-5 pt-3 pb-1 flex flex-col gap-2 font-serif text-[15px] leading-relaxed text-foreground/80">
            {splittedDescription.map((desc, index) => (
              <li key={index}>{desc}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}