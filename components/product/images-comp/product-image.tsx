"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProductImageProps {
  images: string[];
  productName: string;
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
}

export default function ProductImage({
  images,
  productName,
  activeIndex: controlledIndex,
  onIndexChange,
}: ProductImageProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // use controlled index if provided, otherwise fall back to internal
  const activeIndex = controlledIndex ?? internalIndex;

  const setActiveIndex = (i: number) => {
    setInternalIndex(i);
    onIndexChange?.(i);
  };

  if (!images || images.length === 0) return null;

  const prev = () =>
    setActiveIndex((activeIndex - 1 + images.length) % images.length);
  const next = () => setActiveIndex((activeIndex + 1) % images.length);

  const goTo = (i: number) => {
    setActiveIndex(i);
    setIsPaused(true);
  };

  const handlePrev = () => {
    prev();
    setIsPaused(true);
  };
  const handleNext = () => {
    next();
    setIsPaused(true);
  };

  useEffect(() => {
    if (images.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setActiveIndex((activeIndex + 1) % images.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [images.length, isPaused, activeIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const threshold = 40;
    if (deltaX > threshold) handlePrev();
    else if (deltaX < -threshold) handleNext();
    touchStartX.current = null;
  };

  return (
    <div className="w-full">
      {/* Desktop */}
      <div className="hidden md:flex md:flex-col gap-3 sticky top-4">
        <div className="relative w-full aspect-[4/5] md:h-[calc(100vh-2rem)] md:max-h-[850px] rounded-2xl overflow-hidden bg-muted">
          <Image
            src={images[activeIndex]}
            alt={productName}
            fill
            className="object-cover transition-opacity duration-300"
            sizes="(max-width: 1280px) 50vw, 600px"
            priority
          />
          <span className="absolute bottom-3 right-3 text-xs text-muted-foreground bg-background/80 backdrop-blur-sm border border-border rounded-full px-2.5 py-1">
            {activeIndex + 1} / {images.length}
          </span>
        </div>

        <div className="flex gap-2 self-center">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`relative w-16 h-16 rounded-lg overflow-hidden border transition-all duration-150 shrink-0
                ${
                  activeIndex === index
                    ? "border-foreground ring-1 ring-foreground"
                    : "border-border hover:border-foreground/40"
                }`}
            >
              <Image
                src={image}
                alt={`${productName} ${index + 1}`}
                fill
                className="object-cover"
                sizes="64px"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Mobile */}
      <div className="md:hidden">
        <div
          className="relative aspect-square rounded-2xl overflow-hidden bg-muted"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex h-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {images.map((image, index) => (
              <div key={index} className="relative w-full h-full shrink-0">
                <Image
                  src={image}
                  alt={`${productName} ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="100vw"
                  priority={index === 0}
                />
              </div>
            ))}
          </div>

          {images.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 border border-border flex items-center justify-center hover:bg-background transition-colors z-10"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 border border-border flex items-center justify-center hover:bg-background transition-colors z-10"
              >
                <ChevronRight className="size-4" />
              </button>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex justify-center gap-1.5 mt-3">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => goTo(index)}
                aria-label={`Go to image ${index + 1}`}
                className={`rounded-full transition-all duration-200
                  ${
                    activeIndex === index
                      ? "w-4 h-1.5 bg-foreground"
                      : "w-1.5 h-1.5 bg-border hover:bg-foreground/40"
                  }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
