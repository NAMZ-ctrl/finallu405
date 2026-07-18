// app/user/user-nav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { label: "Profile", href: "/user/profile" },
  { label: "Orders", href: "/user/orders" },
];

export default function UserNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-5">
      {navLinks.map(({ label, href }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`text-sm transition-colors ${
              isActive
                ? "font-semibold text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}