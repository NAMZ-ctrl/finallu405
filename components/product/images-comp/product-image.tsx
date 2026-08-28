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

  const activeIndex = controlledIndex ?? internalIndex;

  if (!images || images.length === 0) {
    return null;
  }

  const setActiveIndex = (index: number) => {
    setInternalIndex(index);
    onIndexChange?.(index);
  };

  const prev = () => {
    setActiveIndex(
      (activeIndex - 1 + images.length) % images.length
    );
  };

  const next = () => {
    setActiveIndex((activeIndex + 1) % images.length);
  };

  const goTo = (index: number) => {
    setActiveIndex(index);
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

    const deltaX =
      e.changedTouches[0].clientX - touchStartX.current;

    const threshold = 40;

    if (deltaX > threshold) {
      handlePrev();
    } else if (deltaX < -threshold) {
      handleNext();
    }

    touchStartX.current = null;
  };

  return (
    <div className="w-full">
      {/* =====================================================
          DESKTOP / TABLET
      ====================================================== */}
      <div className="hidden md:flex md:flex-col md:gap-4">
        {/* Main Image */}
        <div className="relative w-full overflow-hidden rounded-2xl bg-muted">
          <Image
            src={images[activeIndex]}
            alt={productName}
            width={1600}
            height={2000}
            priority
            quality={90}
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 55vw, 60vw"
            className="block h-auto w-full object-cover transition-opacity duration-300"
          />

          {/* Image Counter */}
          {images.length > 1 && (
            <span className="absolute bottom-4 right-4 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur-md">
              {activeIndex + 1} / {images.length}
            </span>
          )}
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex justify-center gap-2">
            {images.map((image, index) => (
              <button
                key={index}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`View image ${index + 1}`}
                className={`
                  relative h-16 w-16 shrink-0 overflow-hidden rounded-lg
                  border transition-all duration-150
                  ${
                    activeIndex === index
                      ? "border-foreground ring-1 ring-foreground"
                      : "border-border hover:border-foreground/40"
                  }
                `}
              >
                <Image
                  src={image}
                  alt={`${productName} ${index + 1}`}
                  fill
                  quality={80}
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* =====================================================
          MOBILE
      ====================================================== */}
      <div className="md:hidden">
        {/* Main Image */}
        <div
          className="relative w-full overflow-hidden rounded-2xl bg-muted"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex w-full transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${activeIndex * 100}%)`,
            }}
          >
            {images.map((image, index) => (
              <div
                key={index}
                className="relative w-full shrink-0"
              >
                <Image
                  src={image}
                  alt={`${productName} ${index + 1}`}
                  width={1200}
                  height={1200}
                  priority={index === 0}
                  quality={90}
                  sizes="100vw"
                  className="block h-auto w-full object-cover"
                />
              </div>
            ))}
          </div>

          {/* Previous */}
          {images.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/80 backdrop-blur-md transition-colors hover:bg-background"
            >
              <ChevronLeft className="size-4" />
            </button>
          )}

          {/* Next */}
          {images.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/80 backdrop-blur-md transition-colors hover:bg-background"
            >
              <ChevronRight className="size-4" />
            </button>
          )}

          {/* Counter */}
          {images.length > 1 && (
            <span className="absolute bottom-3 right-3 rounded-full border border-border bg-background/80 px-2.5 py-1 text-xs text-muted-foreground backdrop-blur-md">
              {activeIndex + 1} / {images.length}
            </span>
          )}
        </div>

        {/* Mobile Dots */}
        {images.length > 1 && (
          <div className="mt-3 flex justify-center gap-1.5">
            {images.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Go to image ${index + 1}`}
                className={`
                  rounded-full transition-all duration-200
                  ${
                    activeIndex === index
                      ? "h-1.5 w-4 bg-foreground"
                      : "h-1.5 w-1.5 bg-border hover:bg-foreground/40"
                  }
                `}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}