"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const STORAGE_KEY = "last-non-cart-path";

export default function PathTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/cart") {
      sessionStorage.setItem(STORAGE_KEY, pathname);
    }
  }, [pathname]);

  return null;
}

export function getLastNonCartPath(): string {
  if (typeof window === "undefined") return "/";
  return sessionStorage.getItem(STORAGE_KEY) ?? "/";
}