"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import LandingHeader from "./header/header";

export default function Hero() {
  const [isNavigating, setIsNavigating] = useState(false);
  const router = useRouter();

  const handleStoreClick = (e: React.MouseEvent) => {
    e.preventDefault();

    setIsNavigating(true);
    router.push("/collections/all-products");
  };

  return (
    <section className="relative flex h-dvh w-full flex-col overflow-hidden">
      <LandingHeader />

      {/* HERO BACKGROUND */}
      <div className="absolute inset-0 z-1 h-full w-full">
        {/* Mobile Image - Portrait */}
        <div className="absolute inset-0 md:hidden">
          <Image
            src="/potrait.jpg"
            alt="Hero background"
            fill
            priority
            quality={85}
            sizes="100vw"
            className="object-cover"
          />
        </div>

        {/* Desktop Image - Landscape */}
        <div className="absolute inset-0 hidden md:block">
          <Image
            src="/landscape1.jpg"
            alt="Hero background"
            fill
            priority
            quality={85}
            sizes="100vw"
            className="object-cover"
          />
        </div>
      </div>

      {/* STORE BUTTON */}
      <div className="absolute left-1/2 top-1/2 z-2 w-full -translate-x-1/2 text-center text-5xl text-white">
        <button
          onClick={handleStoreClick}
          className={`
            rounded-lg border border-white p-3
            text-lg font-bold uppercase text-white
            transition-all duration-200 ease-out
            hover:bg-white hover:text-black
            active:scale-90
            ${isNavigating ? "scale-105 opacity-0" : "scale-100 opacity-100"}
          `}
        >
          our store
        </button>
      </div>

      {/* NAVIGATION OVERLAY */}
      <div
        className={`
          pointer-events-none absolute inset-0 z-3
          bg-black transition-opacity duration-300 ease-out
          ${isNavigating ? "opacity-70" : "opacity-0"}
        `}
      />

      {/* SCROLL ARROW */}
      <div className="absolute bottom-6 left-1/2 z-2 -translate-x-1/2 animate-bounce">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 -960 960 960"
          width="24px"
          fill="#ffffff"
        >
          <path d="M440-800v487L216-537l-56 57 320 320 320-320-56-57-224 224v-487h-80Z" />
        </svg>
      </div>
    </section>
  );
}
