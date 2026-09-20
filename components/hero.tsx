"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import LandingHeader from "./header/header";

const mobileImages = [
  "/potrait1.jpg",
  "/potrait2.jpg",
  "/potrait3.jpg",
  "/potrait4.jpg",
];

export default function Hero() {
  const [currentImage, setCurrentImage] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);

  const router = useRouter();

  // Change mobile image every 4 seconds
  useEffect(() => {
  const interval = setInterval(() => {
    setCurrentImage((prev) => {
      const next = (prev + 1) % mobileImages.length;

      console.log("Changing image:", prev, "→", next);

      return next;
    });
  }, 4000);

  return () => clearInterval(interval);
}, []);

  const handleStoreClick = () => {
    setIsNavigating(true);
    router.push("/collections/all-products");
  };

  return (
    <section className="relative flex h-dvh w-full flex-col overflow-hidden">
      <LandingHeader />

      {/* =========================
          MOBILE HERO CAROUSEL
      ========================== */}
      <div className="absolute inset-0 md:hidden">
  {mobileImages.map((image, index) => (
    <Image
      key={image}
      src={image}
      alt={`Hero image ${index + 1}`}
      fill
      priority={index === 0}
      sizes="100vw"
      className={`
        absolute inset-0 object-cover
        transition-all duration-[1500ms] ease-in-out
        ${
          currentImage === index
            ? "z-10 scale-100 opacity-100"
            : "z-0 scale-105 opacity-0"
        }
      `}
    />
  ))}
</div>

      {/* =========================
          DESKTOP HERO IMAGE
      ========================== */}
      <div className="absolute inset-0 hidden md:block">
        <Image
          src="/landscape1.jpg"
          alt="Hero background"
          fill
          priority
          sizes="100vw"
          quality={85}
          className="object-cover"
        />
      </div>

      {/* =========================
          STORE BUTTON
      ========================== */}
      <div className="absolute left-1/2 top-1/2 z-20 w-full -translate-x-1/2 text-center">
        <button
          onClick={handleStoreClick}
          className={`
            rounded-lg
            border border-white
            p-3
            text-lg
            font-bold
            uppercase
            text-white
            transition-all
            duration-300
            ease-out
            hover:bg-white
            hover:text-black
            active:scale-90
            ${
              isNavigating
                ? "scale-105 opacity-0"
                : "scale-100 opacity-100"
            }
          `}
        >
          our store
        </button>
      </div>

      {/* =========================
          NAVIGATION OVERLAY
      ========================== */}
      <div
        className={`
          pointer-events-none
          absolute
          inset-0
          z-3
          bg-black
          transition-opacity
          duration-300
          ease-out
          ${isNavigating ? "opacity-70" : "opacity-0"}
        `}
      />

      {/* =========================
          SCROLL ARROW
      ========================== */}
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