// components/shared/main-header.tsx
import { ShoppingCart } from "lucide-react";
import logo from "@/assets/405logo.png";
import Link from "next/link";
import type { NavLink } from "@/types/store";
import Nav from "@/components/header/nav";
import Image from "next/image";
import UserButton from "@/components/user-button";
import MobileMenu from "@/components/header/mobile-menu";
import UserNav from "@/app/user/user-nav"; // NEW
import { auth } from "@/auth";

const nav_links: NavLink[] = [
  { route: "Home", path: "/" },
  { route: "Shop", path: "/collections/all-products" },
];

export default async function Header() {
  const session = await auth();
  const isAdmin = session?.user?.role === "admin";

  return (
    <header className="min-h-14 grid grid-cols-[1fr_auto_1fr] items-center py-3 px-4 sm:px-6 border-b border-border">
      <div className="flex items-center gap-6">
        <MobileMenu navLinks={nav_links} />
        <nav className="hidden sm:flex items-center gap-6">
          {nav_links.map((nav, index) => (
            <Nav key={index} nav={nav} color="text-black" />
          ))}
          {isAdmin && (
            <Link
              href="/admin/products"
              className="text-sm font-medium tracking-wide uppercase text-foreground hover:opacity-70 transition-opacity"
            >
              Admin
            </Link>
          )}
          {session?.user && <UserNav />}
        </nav>
      </div>

      <Link href="/" className="flex justify-center">
        <Image src={logo} alt="logo" width={120} className="sm:w-32 h-auto" priority />
      </Link>

      <div className="flex items-center justify-end gap-5">
        <Link href="/cart" className="hover:opacity-70 transition-opacity">
          <ShoppingCart size={20} strokeWidth={1.75} />
        </Link>
        <UserButton session={session} />
      </div>
    </header>
  );
}