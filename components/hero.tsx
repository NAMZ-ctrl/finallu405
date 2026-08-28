"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { MobileImages } from "@/libs/helper";
import LandingHeader from "./header/header";

export default function Hero() {
  const [index, setIndex] = useState<number>(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % MobileImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleStoreClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsNavigating(true);
    router.push("/collections/all-products"); // no artificial delay — Next handles real loading via loading.tsx
  };

  return (
    <section className="w-full h-dvh relative flex flex-col overflow-hidden">
      <LandingHeader />

      <div className="absolute inset-0 w-full h-full z-1">
        {MobileImages.map((src, i) => (
          <Image
            key={i}
            src={src}
            alt={`Hero Background ${i}`}
            fill
            priority={i === 0}
            quality={90}
            className={`object-cover absolute inset-0 transition-opacity duration-1000 ease-in-out
              ${index === i ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>

      <div className="absolute z-2 text-white text-5xl w-full text-center top-1/2 left-1/2 -translate-x-1/2">
        <button
          onClick={handleStoreClick}
          className={`uppercase text-white border border-white p-3 text-lg font-bold rounded-lg
            transition-all duration-200 ease-out
            hover:bg-white hover:text-black
            active:scale-90
            ${isNavigating ? "scale-105 opacity-0" : "scale-100 opacity-100"}`}
        >
          our store
        </button>
      </div>

      {/* lighter overlay, never fully opaque — reads as "transitioning" not "crashed" */}
      <div
        className={`absolute inset-0 z-3 bg-black pointer-events-none transition-opacity duration-300 ease-out
          ${isNavigating ? "opacity-70" : "opacity-0"}`}
      />

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-2 animate-bounce">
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
