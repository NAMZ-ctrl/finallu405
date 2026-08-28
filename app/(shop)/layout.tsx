// app/(shop)/layout.tsx

import Header from "@/components/shared/main-header";
import ProductFooter from "@/components/shared/prouct-footer/product-footer";
import PathTracker from "@/components/parallel/path-tracker";
import React from "react";

export default function ShopLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <PathTracker />

      <Header />

      <main className="min-w-0 flex-1">
        {children}
      </main>

      {modal}

      <ProductFooter />
    </div>
  );
}