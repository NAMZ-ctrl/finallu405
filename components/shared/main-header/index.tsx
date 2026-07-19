// components/shared/main-header.tsx
import logo from "@/assets/405logo.png";
import Link from "next/link";
import type { NavLink } from "@/types/store";
import Nav from "@/components/header/nav";
import Image from "next/image";
import MobileMenu from "@/components/header/mobile-menu";
import CartIcon from "@/components/shared/cart-icon";
import { auth } from "@/auth";
import { getMyCart } from "@/actions/cart.action";
import { PackageSearch } from "lucide-react";

const nav_links: NavLink[] = [
  { route: "Home", path: "/" },
  { route: "Shop", path: "/collections/all-products" },
];

export default async function Header() {
  const session = await auth();
  const isAdmin = session?.user?.role === "admin";

  const cart = await getMyCart();
  const initialCartCount = cart ? (cart?.items.reduce((acc, item) => acc + Number(item.qty), 0) ?? 0) : 0;

  return (
    <header className="sticky top-0 z-40 min-h-16 grid grid-cols-[auto_1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-4 py-3 px-4 sm:px-6 border-b border-border bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center gap-6">
        <MobileMenu navLinks={nav_links} isAdmin={isAdmin} />
        <nav className="hidden sm:flex items-center gap-6">
          {nav_links.map((nav, index) => (
            <Nav key={index} nav={nav} color="text-black" />
          ))}
          {isAdmin && (
            <Link
              href="/admin/"
              className="text-sm font-medium tracking-wide uppercase text-foreground/70 hover:text-foreground transition-colors duration-200"
            >
              Admin
            </Link>
          )}
        </nav>
      </div>

      <Link href="/" className="flex justify-center sm:justify-self-center">
        <Image
          src={logo}
          alt="logo"
          width={120}
          className="w-24 sm:w-32 h-auto"
          priority
        />
      </Link>

      <div className="flex items-center justify-end gap-3 sm:gap-5">
        <Link
          href="/track-order"
          className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
        >
          <PackageSearch className="size-4" />
          Track order
        </Link>
        <CartIcon initialCount={initialCartCount} />
      </div>
    </header>
  );
}