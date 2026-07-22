"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, LogOut, Package, User } from "lucide-react";
import Link from "next/link";
import type { Session } from "next-auth";
import { signOutUser } from "@/actions/user.action";

export default function UserButton({ session }: { session: Session | null }) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  console.log("working");
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (!session?.user) {
    return (
      <Link
        href="/sign-in"
        className="flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-border text-sm font-medium hover:bg-muted transition-colors duration-200"
      >
        <User className="size-3.5" />
        Sign in
      </Link>
    );
  }

  const firstName = session.user.name?.split(" ")[0] ?? "Account";
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Account menu"
        aria-expanded={open}
        className="flex items-center gap-1 p-1 rounded-full border border-border hover:bg-muted transition-all duration-200 hover:scale-105 active:scale-95"
      >
        <div className="w-7 h-7 rounded-full bg-foreground text-background text-xs font-semibold flex items-center justify-center">
          {initial}
        </div>
        <ChevronDown
          className={`size-3.5 text-muted-foreground mr-0.5 transition-transform duration-300 ${
            open ? "rotate-180" : "rotate-0"
          }`}
        />
      </button>

      <div
        role="menu"
        className={`absolute right-0 mt-2 w-52 origin-top-right rounded-xl border border-border bg-background shadow-lg overflow-hidden z-50
          transition-all duration-200 ease-out
          ${
            open
              ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
              : "opacity-0 scale-95 -translate-y-1 pointer-events-none"
          }`}
      >
        <div className="px-3.5 py-3 border-b border-border">
          <p className="text-sm font-medium truncate">{session.user.name}</p>
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {session.user.email}
          </p>
        </div>

        <Link
          href="/user/orders"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm hover:bg-muted transition-colors duration-200"
        >
          <Package className="size-4" />
          My orders
        </Link>

        <div className="h-px bg-border my-0.5" />

        <form
          action={signOutUser}
          onSubmit={() => setSigningOut(true)}
        >
          <button
            type="submit"
            disabled={signingOut}
            className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-destructive hover:bg-destructive/10 transition-colors duration-200 w-full text-left disabled:opacity-60"
          >
            <LogOut
              className={`size-4 transition-transform duration-300 ${
                signingOut ? "translate-x-1 -rotate-12" : ""
              }`}
            />
            <span className={`transition-transform duration-200 ${signingOut ? "translate-x-0.5" : ""}`}>
              {signingOut ? "Signing out..." : "Sign out"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}