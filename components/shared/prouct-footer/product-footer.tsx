"use client";

import { useState } from "react";
import Link from "next/link";

const LEGAL = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Refund Policy", href: "/returns" },
  { label: "Shipping Policy", href: "/shipping" },
  { label: "Terms of Service", href: "/terms" },
];

export default function ProductFooter() {
  const currentYear = new Date().getFullYear();
  const [open, setOpen] = useState(false);

  return (
    <footer className="border-t border-border px-4 py-4 flex items-center justify-between relative">
      {/* left — brand + copyright */}
      <div className="flex flex-col">
        <span className="font-black text-xl uppercase tracking-tight">
          Join the Familia!
        </span>
        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
          <span>&copy; {currentYear} 405</span>

          {/* terms dropdown trigger */}
          <div className="relative">
            <button
              onClick={() => setOpen((o) => !o)}
              className="uppercase font-semibold tracking-wide hover:opacity-70 transition-opacity text-foreground"
            >
              Terms and Policies
            </button>

            {open && (
              <>
                {/* backdrop to close */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setOpen(false)}
                />
                <div className="absolute bottom-full mb-2 left-0 z-20 bg-background border border-border rounded-xl shadow-lg py-2 min-w-[180px]">
                  {LEGAL.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="block px-4 py-2.5 text-sm font-semibold hover:bg-muted transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}