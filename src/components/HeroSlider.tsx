"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BannerItem {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  buttonText: string;
  buttonLink: string;
}

interface HeroSliderProps {
  bannersJson?: string;
}

const AUTOPLAY_MS = 6500;

const fallbackBanner: BannerItem = {
  id: "fallback",
  imageUrl: "",
  title: "Everyday essentials, thoughtfully selected",
  subtitle:
    "Discover quality electronics, apparel, and home goods at fair prices — with fast delivery and easy returns.",
  buttonText: "Shop the collection",
  buttonLink: "/shop",
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export default function HeroSlider({ bannersJson = "[]" }: HeroSliderProps) {
  const banners = useMemo<BannerItem[]>(() => {
    try {
      const parsed = JSON.parse(bannersJson);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((banner: Partial<BannerItem>, index: number) => ({
          id: String(banner.id ?? index),
          imageUrl: banner.imageUrl ?? "",
          title: banner.title || fallbackBanner.title,
          subtitle: banner.subtitle || fallbackBanner.subtitle,
          buttonText: banner.buttonText || fallbackBanner.buttonText,
          buttonLink: banner.buttonLink || fallbackBanner.buttonLink,
        }));
      }
    } catch {
      // Fall back to the default banner below.
    }
    return [fallbackBanner];
  }, [bannersJson]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const pointerStart = useRef<{ x: number; y: number; id: number } | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const update = () => setPageHidden(document.visibilityState === "hidden");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  const total = banners.length;
  const paused = hovered || focused || userPaused || reduceMotion || pageHidden;

  const goTo = useCallback(
    (index: number) => {
      if (total === 0) return;
      setCurrentIndex(((index % total) + total) % total);
    },
    [total]
  );

  useEffect(() => {
    if (paused || total <= 1) return;
    const timer = window.setTimeout(() => {
      setCurrentIndex((index) => (index + 1) % total);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [paused, currentIndex, total]);

  const activeIndex = total === 0 ? 0 : currentIndex % total;
  const slide = banners[activeIndex] ?? banners[0];

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("a, input, textarea, select")) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
    if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    }
    if (event.key === "End") {
      event.preventDefault();
      goTo(total - 1);
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.pointerType === "mouse") return;
    const target = event.target as HTMLElement;
    if (target.closest("a, button, input, textarea, select")) return;
    pointerStart.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || start.id !== event.pointerId) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY)) return;

    goTo(activeIndex + (deltaX < 0 ? 1 : -1));
  };

  return (
    <section className="container-page pt-4 pb-10 sm:pt-6 sm:pb-12 lg:pb-16">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured collections"
        className="relative touch-pan-y overflow-hidden rounded-xl border border-foreground/15 bg-card text-card-foreground"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setFocused(false);
          }
        }}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
      >
        <p className="sr-only" aria-live={paused ? "polite" : "off"} aria-atomic="true">
          {`Slide ${activeIndex + 1} of ${total}: ${slide.title}`}
        </p>

        <div className="grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div className="order-last flex flex-col justify-center p-6 sm:p-9 lg:order-first lg:min-h-[560px] lg:p-12">
            <div
              key={`${slide.id}-copy`}
              className="animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none"
            >
              <span aria-hidden="true" className="block h-[3px] w-10 bg-primary" />

              <h1 className="mt-6 max-w-xl font-heading text-[clamp(2rem,3.8vw,3.5rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-balance">
                {slide.title}
              </h1>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                {slide.subtitle}
              </p>

              <Button
                render={<Link href={slide.buttonLink || "/shop"} />}
                nativeButton={false}
                size="lg"
                className="mt-8 h-11 rounded-md px-5 shadow-none hover:shadow-none"
              >
                {slide.buttonText || "Explore now"}
                <ArrowUpRight />
              </Button>
            </div>
          </div>

          <div className="relative order-first min-h-[260px] overflow-hidden border-b border-foreground/10 bg-ink sm:min-h-[340px] lg:order-last lg:min-h-[560px] lg:border-b-0 lg:border-l">
            {slide.imageUrl ? (
              <div
                key={`${slide.id}-image`}
                className="absolute inset-0 animate-in fade-in duration-700 motion-reduce:animate-none"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.imageUrl}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-cover"
                  loading={activeIndex === 0 ? "eager" : "lazy"}
                />
              </div>
            ) : (
              <div
                key={`${slide.id}-fallback`}
                aria-hidden="true"
                className="absolute inset-0 bg-ink"
              >
                <div className="absolute inset-0 ismail-grid text-ink-foreground opacity-20" />
              </div>
            )}
          </div>
        </div>

        {total > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-foreground/10 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <span className="font-heading text-[11px] font-bold tabular-nums tracking-[0.16em] text-muted-foreground">
                <span className="text-foreground">{pad(activeIndex + 1)}</span> / {pad(total)}
              </span>

              <div className="flex items-center" role="group" aria-label="Choose slide">
                {banners.map((banner, index) => (
                  <button
                    key={banner.id || index}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Go to slide ${index + 1}: ${banner.title}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    className="group/dot flex h-8 items-center px-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span
                      className={cn(
                        "block h-[3px] rounded-full transition-all duration-300",
                        index === activeIndex
                          ? "w-7 bg-primary"
                          : "w-3 bg-foreground/20 group-hover/dot:bg-foreground/50"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {!reduceMotion && (
                <button
                  type="button"
                  onClick={() => setUserPaused((value) => !value)}
                  aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
                  aria-pressed={userPaused}
                  className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  {userPaused ? <Play className="size-4" /> : <Pause className="size-4" />}
                </button>
              )}

              <button
                type="button"
                onClick={() => goTo(activeIndex - 1)}
                aria-label="Previous slide"
                className="flex size-9 items-center justify-center rounded-full border border-foreground/15 text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => goTo(activeIndex + 1)}
                aria-label="Next slide"
                className="flex size-9 items-center justify-center rounded-full border border-foreground/15 text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}

        {total > 1 && !paused && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[2px] bg-foreground/10"
          >
            <div
              key={activeIndex}
              className="ismail-carousel-progress h-full bg-primary"
              style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
