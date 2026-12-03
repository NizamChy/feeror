"use client";

import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatPrice } from "@feeror/ui/money";

export type FeaturedSlide = {
  title: string;
  label: string;
  image: string;
  href: string;
  from: number | null;
};

/** Flat coverflow: the centre slide is large, neighbours step down in size. No 3D rotation. */
export function FeaturedCarousel({ slides }: { slides: FeaturedSlide[] }) {
  const n = slides.length;
  const [active, setActive] = useState(Math.floor(n / 2));
  const [paused, setPaused] = useState(false);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  const go = useCallback((i: number) => setActive(((i % n) + n) % n), [n]);

  useEffect(() => {
    if (paused || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setActive((a) => (a + 1) % n), 4500);
    return () => clearInterval(t);
  }, [paused, n]);

  const offset = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div
        className="relative h-[440px] touch-pan-y select-none [--spread:0.62] md:h-[520px] md:[--spread:1]"
        role="group"
        aria-roledescription="carousel"
        aria-label="Featured collections"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(active + 1);
          if (e.key === "ArrowLeft") go(active - 1);
        }}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, moved: false };
          dragged.current = false;
        }}
        onPointerUp={(e) => {
          const start = drag.current;
          drag.current = null;
          if (!start) return;
          const dx = e.clientX - start.x;
          if (Math.abs(dx) > 40) {
            // Swallow the click that follows a swipe, or it would land on the old
            // centre slide (now off-centre) and jump straight back.
            start.moved = true;
            dragged.current = true;
            go(active + (dx < 0 ? 1 : -1));
          }
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onClickCapture={(e) => {
          if (dragged.current) {
            dragged.current = false;
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        {slides.map((s, i) => {
          const d = offset(i);
          const abs = Math.abs(d);
          const isActive = d === 0;
          const scale = isActive ? 1 : abs === 1 ? 0.78 : abs === 2 ? 0.64 : 0.54;
          const x = Math.sign(d) * (abs === 0 ? 0 : abs === 1 ? 300 : abs === 2 ? 520 : 690);
          return (
            <div
              key={s.title}
              aria-hidden={!isActive}
              className="absolute top-0 left-1/2 h-full w-[280px] transition-[transform,opacity] duration-700 ease-[var(--ease-out-soft)] md:w-[340px]"
              style={{
                transform: `translateX(calc(-50% + ${x}px * var(--spread, 1))) scale(${scale})`,
                zIndex: 10 - abs,
                opacity: abs > 3 ? 0 : 1,
              }}
            >
              <Link
                href={s.href}
                tabIndex={isActive ? 0 : -1}
                onClick={(e) => {
                  if (!isActive) {
                    e.preventDefault();
                    go(i);
                  }
                }}
                className="group relative block h-full overflow-hidden rounded-[28px] bg-mist"
              >
                <Image
                  src={s.image}
                  alt={s.title}
                  fill
                  sizes="340px"
                  draggable={false}
                  className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-soft)] group-hover:scale-105"
                />
                <div
                  className={`absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0)_45%,rgb(0_0_0/0.55)_100%)] transition-opacity duration-500 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
                {!isActive && <div className="absolute inset-0 bg-surface/25" />}
                <div
                  className={`transition-opacity duration-500 ${isActive ? "opacity-100" : "opacity-0"}`}
                >
                  <span className="absolute top-5 left-5 rounded-full bg-surface px-3 py-1 text-xs font-semibold">
                    New
                  </span>
                  <span className="absolute top-5 right-4 origin-top-right translate-x-0 text-sm font-medium text-surface [writing-mode:vertical-rl]">
                    {s.label}
                  </span>
                  <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 text-surface">
                    <p className="font-display text-[28px] leading-tight">{s.title}</p>
                    {s.from !== null && (
                      <p className="shrink-0 text-right text-xs text-surface/80">
                        From
                        <span className="block text-lg font-bold text-surface">
                          {formatPrice(s.from)}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-center gap-5">
        <button
          type="button"
          aria-label="Previous"
          onClick={() => go(active - 1)}
          className="btn-round"
        >
          <ChevronLeft size={18} strokeWidth={1.75} />
        </button>
        <Link
          href={slides[active]?.href ?? "/shop"}
          aria-label={`Shop ${slides[active]?.title ?? ""}`}
          className="grid h-14 w-14 place-items-center rounded-full bg-ink text-surface shadow-[0_10px_24px_-10px_rgb(0_0_0/0.6)] transition-transform hover:scale-105"
        >
          <ShoppingBag size={20} strokeWidth={1.75} />
        </Link>
        <button
          type="button"
          aria-label="Next"
          onClick={() => go(active + 1)}
          className="btn-round"
        >
          <ChevronRight size={18} strokeWidth={1.75} />
        </button>
      </div>
      <div className="mt-5 flex justify-center gap-1.5">
        {slides.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-label={`Show ${s.title}`}
            aria-current={i === active}
            onClick={() => go(i)}
            className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-8 bg-ink" : "w-1.5 bg-ink/20 hover:bg-ink/40"}`}
          />
        ))}
      </div>
    </div>
  );
}
