"use client";

import Nav from "@/components/header/nav";
import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/405logo.png";
import close from "@/assets/bg/close1.svg";
import menu from "@/assets/bg/mobile/menu3.svg";
import { ShoppingCart } from "lucide-react";
import { useToggleContext } from "@/context/toggleContext";
import { useCartStore } from "@/store/cart-store";
import { useEffect, useState } from "react";

export default function LandingHeader() {
  const context = useToggleContext();
  const cartCount = useCartStore((s) => s.count);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    if (cartCount === 0) return;
    setBump(true);
    const timeout = setTimeout(() => setBump(false), 300);
    return () => clearTimeout(timeout);
  }, [cartCount]);

  return (
    <header className="fixed top-0 left-0 w-full z-50 grid grid-cols-[1fr_auto_1fr] items-center px-4 py-4 sm:px-8">
      {/* left — nav links, desktop only */}
      <nav className="hidden md:flex items-center gap-6">
        {context?.nav_links.map((nav, index) => (
          <Nav key={index} nav={nav} color="text-white" />
        ))}
      </nav>

      {/* mobile hamburger — left slot on small screens */}
      <div
        className="md:hidden justify-self-start hover:cursor-pointer"
        onClick={context?.handleOpenClick}
      >
        <Image src={menu} alt="menu" className="size-6 invert" />
      </div>

      {/* center — logo, original colors preserved */}
      <Link href="/" className="justify-self-center">
        <Image src={logo} alt="405" width={200} className="w-40 sm:w-40 h-auto" priority />
      </Link>

      {/* right — cart */}
      <div className="justify-self-end">
        <Link href="/cart" className="relative text-white hover:opacity-70 transition-opacity">
          <ShoppingCart className="size-5" strokeWidth={1.75} />
          {cartCount > 0 && (
            <span
              className={`absolute -top-2 -right-2 min-w-4 h-4 px-1 rounded-full bg-white text-black
                text-[10px] font-semibold flex items-center justify-center transition-transform duration-200
                ${bump ? "scale-125" : "scale-100"}`}
            >
              {cartCount}
            </span>
          )}
        </Link>
      </div>

      {/* mobile drawer */}
      <aside
        className={`md:hidden fixed right-0 top-0 h-dvh w-4/5 max-w-xs bg-black z-[60] p-6 flex flex-col
          transition-transform duration-300 ease-out
          ${context?.open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div
          onClick={context?.handleCloseClick}
          className="self-end hover:cursor-pointer hover:opacity-70 transition-opacity"
        >
          <Image src={close} alt="Close menu" className="size-6 invert" />
        </div>
        <nav className="flex flex-col gap-8 mt-12">
          {context?.nav_links.map((nav, index) => (
            <Nav key={index} nav={nav} color="text-white" />
          ))}
        </nav>
      </aside>

      {/* backdrop behind mobile drawer */}
      {context?.open && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-[55]"
          onClick={context?.handleCloseClick}
        />
      )}
    </header>
  );
}