// components/header/mobile-menu.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavLink } from "@/types/store";
import { Menu, X } from "lucide-react";

interface MobileMenuProps {
  navLinks: NavLink[];
  isAdmin?: boolean;
  isSignedIn?: boolean;
}

export default function MobileMenu({ navLinks, isAdmin, isSignedIn }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock scroll while open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const links = [
    ...navLinks,
    ...(isAdmin ? [{ route: "Admin", path: "/admin/products" }] : []),
    ...(isSignedIn ? [{ route: "Account", path: "/user" }] : []),
  ];

  return (
    <div className="sm:hidden">
      <button
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="p-2 -ml-2 rounded-md hover:bg-muted transition-colors duration-200"
      >
        <Menu size={22} strokeWidth={1.75} />
      </button>

      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden
        className={`fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 ease-out ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Panel */}
      <nav
        aria-hidden={!open}
        className={`fixed top-0 left-0 z-50 h-dvh w-[78%] max-w-xs bg-background shadow-2xl
          transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]
          ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <span className="text-sm font-medium tracking-wide uppercase text-foreground/60">
            Menu
          </span>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="p-2 -mr-2 rounded-md hover:bg-muted transition-colors duration-200"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <ul className="flex flex-col px-2 py-3">
          {links.map((nav, i) => (
            <li
              key={nav.path}
              className="overflow-hidden"
              style={{
                transitionProperty: "opacity, transform",
                transitionDuration: "350ms",
                transitionTimingFunction: "ease-out",
                transitionDelay: open ? `${80 + i * 45}ms` : "0ms",
                opacity: open ? 1 : 0,
                transform: open ? "translateX(0)" : "translateX(-16px)",
              }}
            >
              <Link
                href={nav.path}
                className={`block px-4 py-3 rounded-lg text-base font-medium transition-colors duration-200 ${
                  pathname === nav.path
                    ? "bg-muted text-foreground"
                    : "text-foreground/80 hover:bg-muted hover:text-foreground"
                }`}
              >
                {nav.route}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}