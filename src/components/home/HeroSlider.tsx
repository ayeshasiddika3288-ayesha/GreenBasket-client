"use client";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Pause,
  Play,
  Sparkles,
  Truck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState, type KeyboardEvent } from "react";

const HERO_SLIDES = [
  {
    id: "fresh-harvest",
    badge: "Farm-to-Table Freshness",
    heading: "Crisp Organic Produce Delivered to Your Doorstep",
    description:
      "Explore hand-picked vegetables, seasonal fruits, and local dairy sourced daily from trusted neighborhood grocery stores.",
    ctaLabel: "Shop Now",
    ctaHref: "/shop",
    secondaryLabel: "Browse Categories",
    secondaryHref: "/#categories",
    accentBg: "from-emerald-950 via-emerald-900 to-teal-900",
    highlightLabel: "Daily Morning Harvest",
    highlightStat: "100% Quality Checked",
    icon: Leaf,
  },
  {
    id: "smart-savings",
    badge: "Weekly Store Deals",
    heading: "Save More on Everyday Pantry & Household Essentials",
    description:
      "Compare transparent prices across verified local stores and unlock active store discounts without compromising quality.",
    ctaLabel: "Shop Now",
    ctaHref: "/shop?onOffer=true",
    secondaryLabel: "View Special Offers",
    secondaryHref: "/#offers",
    accentBg: "from-teal-950 via-emerald-900 to-green-900",
    highlightLabel: "Live Store Discounts",
    highlightStat: "Transparent Pricing",
    icon: Sparkles,
  },
  {
    id: "express-delivery",
    badge: "Fast Neighborhood Delivery",
    heading: "Order in Minutes, Track Every Step to Your Home",
    description:
      "Choose Cash on Delivery or secure online payment and follow your order status from store confirmation to delivery.",
    ctaLabel: "Shop Now",
    ctaHref: "/shop?availability=in_stock",
    secondaryLabel: "Explore Partner Stores",
    secondaryHref: "/#stores",
    accentBg: "from-slate-900 via-emerald-950 to-teal-900",
    highlightLabel: "Same-Day Dispatch",
    highlightStat: "7 AM – 10 PM Service",
    icon: Truck,
  },
] as const;

export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const currentSlide = HERO_SLIDES[activeIndex];
  const SlideIcon = currentSlide.icon;

  const goPrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
    );
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
  };

  return (
    <section
      aria-label="Promotional grocery highlights"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mx-auto max-w-7xl px-4 pt-6 focus:outline-none sm:px-6 sm:pt-8"
    >
      <div
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${currentSlide.accentBg} text-white shadow-lg`}
      >
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative grid min-h-[380px] grid-cols-1 items-center gap-8 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="space-y-5"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-200 backdrop-blur">
                  <SlideIcon className="h-3.5 w-3.5" />
                  {currentSlide.badge}
                </span>

                <h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                  {currentSlide.heading}
                </h1>

                <p className="max-w-xl text-sm leading-relaxed text-emerald-50/85 sm:text-base">
                  {currentSlide.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={currentSlide.ctaHref}
                    className="btn btn-primary gap-2 border-none bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                  >
                    {currentSlide.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={currentSlide.secondaryHref}
                    className="btn btn-outline border-white/30 text-white hover:border-white hover:bg-white/10"
                  >
                    {currentSlide.secondaryLabel}
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="hidden lg:col-span-4 lg:flex lg:justify-end">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentSlide.id}-card`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-xs rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
                  <SlideIcon className="h-6 w-6" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200/80">
                  {currentSlide.highlightLabel}
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {currentSlide.highlightStat}
                </p>
                <div className="mt-5 border-t border-white/15 pt-4 text-xs text-emerald-100/80">
                  Slide {activeIndex + 1} of {HERO_SLIDES.length} • Live store
                  catalog &amp; verified checkout
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Controls */}
        <div className="relative flex items-center justify-between border-t border-white/10 bg-black/15 px-6 py-3 sm:px-12">
          <div className="flex items-center gap-2" role="tablist" aria-label="Slide selection">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-current={idx === activeIndex ? "true" : undefined}
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to slide ${idx + 1}: ${slide.badge}`}
                className={`h-2.5 rounded-full transition-all ${
                  idx === activeIndex
                    ? "w-8 bg-emerald-400"
                    : "w-2.5 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume slide rotation" : "Pause slide rotation"}
              className="btn btn-circle btn-ghost btn-sm text-white hover:bg-white/15"
            >
              {paused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="btn btn-circle btn-ghost btn-sm text-white hover:bg-white/15"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="btn btn-circle btn-ghost btn-sm text-white hover:bg-white/15"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
