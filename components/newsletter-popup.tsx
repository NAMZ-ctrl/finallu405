"use client";

import { useEffect, useState, useActionState } from "react";
import { X } from "lucide-react";
import { subscribeToNewsletter } from "@/actions/newsletter.action";

const STORAGE_KEY = "newsletter-popup-dismissed";
const SHOW_DELAY_MS = 1500;

export default function NewsletterPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [state, formAction, isPending] = useActionState(subscribeToNewsletter, {
    success: false,
    message: ""
  });

  useEffect(() => {
    const dismissed = localStorage.getItem(STORAGE_KEY);
    if (dismissed) return;

    const timer = setTimeout(() => setIsOpen(true), SHOW_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      localStorage.setItem(STORAGE_KEY, "true");
    }, 200);
  };

  useEffect(() => {
    if (state.success) {
      const timer = setTimeout(() => handleClose(), 1800);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center px-4 transition-opacity duration-200
        ${isClosing ? "opacity-0" : "opacity-100"}`}
    >
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* modal */}
      <div
        className={`relative w-full max-w-md bg-background rounded-2xl overflow-hidden shadow-2xl border border-border
          transition-all duration-200 ${isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100"}`}
      >
        <button
          onClick={handleClose}
          aria-label="Close"
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-muted transition-colors"
        >
          <X className="size-4" />
        </button>

        {/* decorative top section */}
        <div className="bg-black text-white px-8 pt-10 pb-8 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-white/60 mb-2">
            405
          </p>
          <h2 className="text-2xl font-black uppercase tracking-tight">
            Join the Familia
          </h2>
          <p className="text-sm text-white/70 mt-2 max-w-xs mx-auto">
            Be first to know about new drops, restocks, and exclusive offers.
          </p>
        </div>

        {/* form */}
        <div className="px-8 py-6">
          {state.success ? (
            <div className="text-center py-4">
              <p className="text-sm font-medium text-foreground">
                {state.message}
              </p>
            </div>
          ) : (
            <form action={formAction} className="grid gap-3">
              <input
                type="email"
                name="email"
                required
                placeholder="you@example.com"
                className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-foreground transition-colors"
              />
              {state.message && !state.success && (
                <p className="text-xs text-destructive">{state.message}</p>
              )}
              <button
                type="submit"
                disabled={isPending}
                className="w-full h-11 rounded-lg bg-black text-white text-sm font-semibold uppercase tracking-wide hover:bg-neutral-800 transition-colors disabled:opacity-60"
              >
                {isPending ? "Joining..." : "Sign me up"}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors mx-auto"
              >
                No thanks, maybe later
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}