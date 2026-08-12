"use client";

import { useState, useActionState } from "react";
import Link from "next/link";
import { subscribeToNewsletter } from "@/actions/newsletter.action";
import { ArrowRight, Loader, ChevronUp, Mail } from "lucide-react";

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
    <footer className="border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="py-10 grid gap-10 sm:grid-cols-2 sm:items-start">
          {/* left — brand + legal */}
          <div className="grid gap-4">
            <div>
              <h2 className="font-black text-2xl uppercase tracking-tight leading-none">
                Join the Familia
              </h2>
            </div>

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>&copy; {currentYear} 405</span>

              <div className="relative">
                <button
                  onClick={() => setOpen((o) => !o)}
                  className="flex items-center gap-1 uppercase font-semibold tracking-wide hover:opacity-70 transition-opacity text-foreground"
                >
                  Terms & Policies
                  <ChevronUp
                    className={`size-3 transition-transform duration-200 ${open ? "" : "rotate-180"}`}
                  />
                </button>

                {open && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setOpen(false)}
                    />
                    <div className="absolute bottom-full mb-2 left-0 z-20 bg-background border border-border rounded-xl shadow-lg py-2 min-w-[190px] overflow-hidden">
                      {LEGAL.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="block px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors"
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

          {/* right — email signup */}
          <div className="w-full sm:justify-self-end sm:max-w-sm">
            {state.success ? (
              <div className="flex items-center gap-2 text-sm font-medium text-foreground sm:justify-end">
                <Mail className="size-4 shrink-0" />
                {state.message}
              </div>
            ) : (
              <form action={formAction} className="grid gap-2">
                <label className="text-xs uppercase tracking-wide text-muted-foreground font-semibold sm:text-right">
                  Get updates
                </label>
                <div className="flex items-center border border-border rounded-full overflow-hidden bg-background focus-within:border-foreground transition-colors pl-4">
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="you@example.com"
                    className="flex-1 min-w-0 py-2.5 text-sm bg-transparent outline-none placeholder:text-muted-foreground"
                  />
                  <button
                    type="submit"
                    disabled={isPending}
                    aria-label="Subscribe"
                    className="shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-black text-white hover:bg-neutral-800 transition-colors disabled:opacity-60 m-0.5"
                  >
                    {isPending ? (
                      <Loader className="size-3.5 animate-spin" />
                    ) : (
                      <ArrowRight className="size-3.5" />
                    )}
                  </button>
                </div>
                {state.message && !state.success && (
                  <p className="text-xs text-destructive sm:text-right">{state.message}</p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}