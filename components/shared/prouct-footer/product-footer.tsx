"use client";

import { useState, useActionState } from "react";
import Link from "next/link";
import { subscribeToNewsletter } from "@/actions/newsletter.action";
import { ArrowRight, Loader } from "lucide-react";

const LEGAL = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Refund Policy", href: "/returns" },
  { label: "Shipping Policy", href: "/shipping" },
  { label: "Terms of Service", href: "/terms" },
];

export default function ProductFooter() {
  const currentYear = new Date().getFullYear();
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(subscribeToNewsletter, {
    success: false,
    message: "",
  });

  return (
    <footer className="border-t border-border px-4 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 relative">
      {/* left — brand + copyright */}
      <div className="flex flex-col">
        <span className="font-black text-xl uppercase tracking-tight">
          Join the Familia!
        </span>
        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
          <span>&copy; {currentYear} 405</span>

          <div className="relative">
            <button
              onClick={() => setOpen((o) => !o)}
              className="uppercase font-semibold tracking-wide hover:opacity-70 transition-opacity text-foreground"
            >
              Terms and Policies
            </button>

            {open && (
              <>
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

      {/* right — email signup, stacks below on mobile via flex-col above */}
      <div className="w-full sm:w-auto sm:max-w-xs">
        {state.success ? (
          <p className="text-sm font-medium text-foreground sm:text-right">
            {state.message}
          </p>
        ) : (
          <form action={formAction} className="grid gap-1.5">
            <label className="text-xs uppercase tracking-wide text-muted-foreground font-semibold sm:text-right">
              Get updates on drops
            </label>
            <div className="flex items-center border border-border rounded-lg overflow-hidden bg-background focus-within:border-foreground transition-colors">
              <input
                type="email"
                name="email"
                required
                placeholder="you@example.com"
                className="flex-1 min-w-0 px-3 py-2.5 text-sm bg-transparent outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                disabled={isPending}
                aria-label="Subscribe"
                className="shrink-0 w-10 h-10 flex items-center justify-center bg-black text-white hover:bg-neutral-800 transition-colors disabled:opacity-60"
              >
                {isPending ? (
                  <Loader className="size-4 animate-spin" />
                ) : (
                  <ArrowRight className="size-4" />
                )}
              </button>
            </div>
            {state.message && !state.success && (
              <p className="text-xs text-destructive">{state.message}</p>
            )}
          </form>
        )}
      </div>
    </footer>
  );
}