"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export type HeroSlide = {
  eyebrow: string;
  title: string;
  /** Second line of the headline, set in italic. */
  accent: string;
  body: string;
  image: string;
  alt: string;
  /** CSS object-position that keeps the subject in frame when the photo is cropped. */
  focus: string;
  /** Short name shown on the thumbnail card. */
  label: string;
  cta: { label: string; href: string };
  secondary: { label: string; href: string };
};

/** How long a slide stays before autoplay moves on, and how long the change takes. */
const DURATION = 7000;
const TRANSITION = 1000;
const EASE = "cubic-bezier(0.77, 0, 0.175, 1)";

type Box = { top: number; left: number; width: number; height: number };
type Motion = {
  from: number;
  to: number;
  /** "in": the new slide grows out of `box`. "out": the old slide shrinks into `box`. */
  layer: "in" | "out";
  /** A thumbnail's box relative to the stage, or null to wipe from an edge (no thumbnails). */
  box: Box | null;
  edge: "left" | "right";
};

const pad = (n: number) => String(n).padStart(2, "0");

/** An element's box relative to the stage; null when it isn't on screen (thumbnails on phones). */
function boxWithin(el: Element | null | undefined, stage: Element | null): Box | null {
  if (!el || !stage) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return null;
  const s = stage.getBoundingClientRect();
  return { top: r.top - s.top, left: r.left - s.left, width: r.width, height: r.height };
}

/**
 * Full-bleed hero carousel. The next look waits as a card at the bottom right; going forward,
 * that card grows into the full frame. Going back, the current look shrinks into the card slot.
 * On phones (no cards shown) slides wipe in from the side instead.
 *
 * Autoplay is driven by the progress bar's CSS animation, so the bar and the slide change can
 * never drift apart. It pauses on hover, keyboard focus, off-screen, the pause button and for
 * people who ask for reduced motion.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const [motion, setMotion] = useState<Motion | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [reduced, setReduced] = useState(false);

  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const slots = useRef<(HTMLButtonElement | null)[]>([]);
  const busy = useRef(false);
  const indexRef = useRef(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const paused = userPaused || hovered || focused || !onScreen || reduced;
  const queue = Array.from({ length: Math.min(3, n - 1) }, (_, k) => (index + 1 + k) % n);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e!.isIntersecting), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback(
    (to: number, dir: "next" | "prev", slot = 0) => {
      const from = indexRef.current;
      if (busy.current || n < 2 || to === from) return;
      indexRef.current = to;
      if (reduced) {
        setIndex(to);
        return;
      }
      busy.current = true;
      // Forward: the clicked (or first) card grows. Back: the current look returns to card 1.
      setMotion({
        from,
        to,
        layer: dir === "next" ? "in" : "out",
        box: boxWithin(slots.current[dir === "next" ? slot : 0], stage.current),
        edge: dir === "next" ? "right" : "left",
      });
      setIndex(to);
    },
    [n, reduced],
  );

  const next = useCallback(() => go((indexRef.current + 1) % n, "next"), [go, n]);
  const prev = useCallback(() => go((indexRef.current - 1 + n) % n, "prev"), [go, n]);

  // Run the change with the Web Animations API: it is measured, so it matches every layout.
  useLayoutEffect(() => {
    if (!motion) return;
    const el = layers.current[motion.layer === "in" ? motion.to : motion.from];
    const s = stage.current;
    if (!el || !s) {
      busy.current = false;
      setMotion(null);
      return;
    }
    let frames: Keyframe[];
    if (motion.box) {
      const b = motion.box;
      const card = {
        top: `${b.top}px`,
        left: `${b.left}px`,
        width: `${b.width}px`,
        height: `${b.height}px`,
        borderRadius: "18px",
      };
      const full = {
        top: "0px",
        left: "0px",
        width: `${s.clientWidth}px`,
        height: `${s.clientHeight}px`,
        borderRadius: "0px",
      };
      frames = motion.layer === "in" ? [card, full] : [full, card];
    } else {
      const hidden = motion.edge === "right" ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
      frames = [{ clipPath: hidden }, { clipPath: "inset(0 0 0 0)" }];
      if (motion.layer === "out") frames.reverse();
    }
    const anim = el.animate(frames, { duration: TRANSITION, easing: EASE, fill: "both" });
    anim.onfinish = () => {
      busy.current = false;
      setMotion(null);
    };
    // Cancelled only once React has re-layered the slides, so the old one never flashes back.
    return () => anim.cancel();
  }, [motion]);

  const layerState = (i: number) => {
    if (motion && (i === motion.from || i === motion.to)) {
      const onTop = motion.layer === "in" ? motion.to : motion.from;
      return { shown: true, z: i === onTop ? 20 : 10 };
    }
    return { shown: i === index, z: 10 };
  };

  const slide = slides[index]!;

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Featured looks"
      className="relative isolate h-[calc(100svh-104px)] max-h-[900px] min-h-[540px] overflow-hidden sm:min-h-[600px] bg-ink text-surface lg:min-h-[640px]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const s = swipe.current;
        swipe.current = null;
        if (!s) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
          if (dx < 0) next();
          else prev();
        }
      }}
      onPointerCancel={() => (swipe.current = null)}
    >
      {/* Photo stage: the whole hero on phones and tablets, the right side on desktop. */}
      <div ref={stage} className="absolute inset-0 touch-pan-y lg:left-[44%]">
        {slides.map((s, i) => {
          const { shown, z } = layerState(i);
          const live = i === index || (motion !== null && i === motion.from);
          return (
            <div
              key={s.image}
              ref={(el) => {
                layers.current[i] = el;
              }}
              aria-hidden={i !== index}
              className={`absolute top-0 left-0 h-full w-full overflow-hidden bg-iron ${
                shown ? "" : "invisible"
              }`}
              style={{ zIndex: z }}
            >
              <Image
                src={s.image}
                alt={i === index ? s.alt : ""}
                fill
                priority={i === 0}
                loading={i === 0 ? undefined : "eager"}
                sizes="(min-width: 1024px) 56vw, 100vw"
                className={`object-cover ${live ? "animate-hero-zoom" : "scale-[1.08]"}`}
                style={{ objectPosition: s.focus }}
              />
            </div>
          );
        })}

        {/* Legibility: text sits over the photo below lg; the cards always sit over it. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[25] bg-[linear-gradient(180deg,rgb(18_18_18/0.3)_0%,rgb(18_18_18/0)_22%,rgb(18_18_18/0.45)_45%,rgb(18_18_18/0.88)_68%,rgb(18_18_18/0.96)_100%)] lg:bg-[linear-gradient(90deg,rgb(18_18_18/0.55)_0%,rgb(18_18_18/0)_22%),linear-gradient(180deg,rgb(18_18_18/0)_60%,rgb(18_18_18/0.55)_100%)]"
        />

        {/* Up next: the following looks as cards. Hidden on phones, where they'd cover the copy. */}
        {queue.length > 0 && (
          <div className="absolute right-6 bottom-8 z-30 hidden md:block lg:right-10 lg:bottom-12">
            <p className="mb-3 text-right text-[11px] font-semibold tracking-[0.22em] text-surface/70 uppercase">
              Up next
            </p>
            <ul key={index} className="flex gap-3 lg:gap-4">
              {queue.map((i, k) => (
                <li
                  key={i}
                  className={`animate-hero-thumb ${k === 2 ? "hidden xl:block" : ""}`}
                  style={{ animationDelay: `${motion ? 380 + k * 70 : 0}ms` }}
                >
                  <button
                    ref={(el) => {
                      slots.current[k] = el;
                    }}
                    type="button"
                    onClick={() => go(i, "next", k)}
                    aria-label={`Show slide ${i + 1}: ${slides[i]!.label}`}
                    className="group relative block aspect-[3/4] w-[104px] overflow-hidden rounded-[18px] bg-iron shadow-[0_24px_40px_-20px_rgb(0_0_0/0.7)] ring-1 ring-white/15 transition-transform duration-500 ease-[var(--ease-out-soft)] hover:-translate-y-1.5 lg:w-[128px]"
                  >
                    <Image
                      src={slides[i]!.image}
                      alt=""
                      fill
                      sizes="140px"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                      style={{ objectPosition: slides[i]!.focus }}
                    />
                    <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0)_45%,rgb(0_0_0/0.75)_100%)]" />
                    <span className="absolute inset-x-2.5 bottom-2.5 text-left">
                      <span className="block font-display text-[11px] text-surface/70 tabular-nums">
                        {pad(i + 1)}
                      </span>
                      <span className="block text-[13px] leading-tight font-semibold">
                        {slides[i]!.label}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Copy and controls: over the photo below lg, its own ink panel on desktop. */}
      <div className="relative z-30 flex h-full flex-col justify-end px-5 pt-10 pb-6 sm:px-8 sm:pb-8 md:pr-[300px] lg:w-[44%] lg:justify-between lg:py-14 lg:pr-12 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        <span
          key={`n${index}`}
          aria-hidden
          className="pointer-events-none absolute -bottom-16 -left-6 hidden animate-fade-in font-display text-[clamp(14rem,24vw,22rem)] leading-none text-surface/[0.035] select-none lg:block"
        >
          {pad(index + 1)}
        </span>

        <p className="hidden items-center gap-3 text-[12px] font-semibold tracking-[0.24em] text-surface/60 uppercase lg:flex">
          <span className="h-px w-8 bg-surface/40" />
          The Feeror lookbook
        </p>

        <div
          key={index}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${n}`}
          aria-live={paused ? "polite" : "off"}
          className="max-w-xl"
        >
          <p className="hero-rise text-[12px] font-semibold tracking-[0.24em] text-surface/75 uppercase sm:text-[13px]">
            {slide.eyebrow}
          </p>
          <h1 className="hero-rise mt-3 font-display text-[clamp(2.25rem,10.5vw,4.4rem)] sm:mt-4 leading-[0.98] [animation-delay:370ms] lg:text-[clamp(3rem,4.6vw,5.2rem)]">
            {slide.title}
            <br />
            <em className="text-[#e7ab94]">{slide.accent}</em>
          </h1>
          <p className="hero-rise mt-4 line-clamp-2 max-w-md text-[14px] sm:mt-5 sm:line-clamp-3 leading-relaxed text-surface/75 [animation-delay:490ms] sm:text-base">
            {slide.body}
          </p>
          <div className="hero-rise mt-6 flex flex-wrap gap-2.5 sm:mt-7 sm:gap-3 [animation-delay:610ms]">
            <Link
              href={slide.cta.href}
              className="btn bg-surface text-ink hover:bg-mist max-sm:px-5 max-sm:py-3 max-sm:text-[13px]"
            >
              {slide.cta.label}
              <ArrowRight size={16} strokeWidth={1.75} />
            </Link>
            <Link
              href={slide.secondary.href}
              className="btn border border-surface/35 text-surface backdrop-blur-sm hover:border-surface hover:bg-surface/10 max-sm:px-5 max-sm:py-3 max-sm:text-[13px]"
            >
              {slide.secondary.label}
            </Link>
          </div>
        </div>

        {n > 1 && (
          <div className="mt-8 flex items-center gap-4 lg:mt-0">
            <p className="shrink-0 font-display text-sm tabular-nums text-surface/60">
              <span className="text-lg text-surface">{pad(index + 1)}</span> / {pad(n)}
            </p>
            <div className="flex max-w-[260px] flex-1 gap-1.5">
              {slides.map((s, i) => (
                <button
                  key={s.image}
                  type="button"
                  onClick={() => go(i, i > index ? "next" : "prev")}
                  aria-label={`Show slide ${i + 1}: ${s.label}`}
                  aria-current={i === index}
                  className="group flex-1 py-3"
                >
                  <span className="relative block h-[3px] overflow-hidden rounded-full bg-surface/25 transition-colors group-hover:bg-surface/45">
                    {i < index && <span className="absolute inset-0 bg-surface/70" />}
                    {i === index &&
                      (reduced ? (
                        <span className="absolute inset-0 bg-surface" />
                      ) : (
                        <span
                          key={index}
                          className="animate-hero-progress absolute inset-0 origin-left bg-surface"
                          style={{
                            animationDuration: `${DURATION}ms`,
                            animationPlayState: paused || motion ? "paused" : "running",
                          }}
                          onAnimationEnd={next}
                        />
                      ))}
                  </span>
                </button>
              ))}
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
                className={heroBtn}
              >
                {userPaused ? (
                  <Play size={15} strokeWidth={2} />
                ) : (
                  <Pause size={15} strokeWidth={2} />
                )}
              </button>
              <button type="button" onClick={prev} aria-label="Previous slide" className={heroBtn}>
                <ArrowLeft size={17} strokeWidth={1.75} />
              </button>
              <button type="button" onClick={next} aria-label="Next slide" className={heroBtn}>
                <ArrowRight size={17} strokeWidth={1.75} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

const heroBtn =
  "grid h-11 w-11 place-items-center rounded-full border border-surface/30 text-surface backdrop-blur-sm transition-colors duration-300 hover:border-surface hover:bg-surface hover:text-ink";
