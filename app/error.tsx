// app/error.tsx
"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.log('error', error)
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h2 className="text-lg font-semibold">Something went wrong</h2>
      <p className="text-sm text-muted-foreground max-w-sm">
        We hit an unexpected error loading this page. Try again, or head back home.
      </p>
      <button
        onClick={reset}
        className="px-4 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition-colors duration-200"
      >
        Try again
      </button>
    </div>
  );
}