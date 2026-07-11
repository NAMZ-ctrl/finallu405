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
    }, 2000);
    return () => clearInterval(interval);
  }, []); // fixed: empty deps — previously recreated the interval on every render

  const handleStoreClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsNavigating(true);
    setTimeout(() => {
      router.push("/collections/all-products");
    }, 400); // matches the transition duration below
  };

  return (
    <section className="w-full h-dvh relative flex flex-col overflow-hidden">
      <LandingHeader />

      <Image
        src={MobileImages[index]}
        alt={`images${index}`}
        className="object-cover w-full h-full absolute z-1 animate-fadein"
      />

      <div className="absolute z-2 text-white text-5xl w-full text-center top-1/2 left-1/2 -translate-x-1/2">
        <button
          onClick={handleStoreClick}
          className={`uppercase text-white border border-white p-3 text-lg font-bold rounded-lg
            transition-all duration-300 ease-out
            hover:bg-white hover:text-black
            active:scale-90
            ${isNavigating ? "scale-125 opacity-0" : "scale-100 opacity-100"}`}
        >
          our store
        </button>
      </div>

      {/* fade-to-black overlay on navigate */}
      <div
        className={`absolute inset-0 z-3 bg-black pointer-events-none transition-opacity duration-400 ease-out
          ${isNavigating ? "opacity-100" : "opacity-0"}`}
      />

      <div className="absolute">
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