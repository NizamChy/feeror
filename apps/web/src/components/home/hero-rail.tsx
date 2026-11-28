"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@ferror/ui/money";

export type RailItem = {
  slug: string;
  title: string;
  image: string;
  price: number;
  colours: string[];
};

/**
 * The signature moment: garments hanging from a forged-iron rail.
 * Hover or focus a garment and it sways (2D, from the hook); its details appear below.
 */
export function HeroRail({ items }: { items: RailItem[] }) {
  const [active, setActive] = useState(Math.min(2, items.length - 1));
  const current = items[active];

  return (
    <section className="relative isolate overflow-hidden bg-[radial-gradient(120%_80%_at_50%_0%,#ffffff_0%,var(--color-canvas)_70%)]">
      <div className="mx-auto max-w-7xl px-4 pt-12 text-center sm:px-8 md:pt-16">
        <p className="animate-fade-up text-[15px] text-stone">Winter 2026 collection</p>
        <h1 className="mt-3 animate-fade-up font-display text-[clamp(2.4rem,6vw,4.6rem)] leading-[1.02] [animation-delay:80ms]">
          Forged for every day.
        </h1>
        <p className="mx-auto mt-4 max-w-md animate-fade-up text-[15px] leading-relaxed text-ink/70 [animation-delay:160ms]">
          Honest fabrics, careful cuts. Pick something off the rail.
        </p>
      </div>

      {/* Rail */}
      <div className="relative mt-10 md:mt-12">
        <div aria-hidden className="absolute inset-x-2 top-0 z-10 sm:inset-x-6">
          <div className="h-[11px] rounded-full bg-[linear-gradient(180deg,#6b6e72_0%,#2b2d2f_55%,#1b1c1d_100%)] shadow-[0_6px_14px_-6px_rgb(0_0_0/0.5)]" />
          <span className="absolute top-1/2 -left-1 h-6 w-6 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#7c7f83,#1b1c1d)]" />
          <span className="absolute top-1/2 -right-1 h-6 w-6 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#7c7f83,#1b1c1d)]" />
        </div>

        <ul
          className="no-scrollbar relative flex snap-x snap-mandatory gap-0 overflow-x-auto px-6 pt-[2px] sm:justify-center sm:px-10"
          aria-label="Garments on the rail"
        >
          {items.map((item, i) => (
            <li
              key={item.slug}
              className="w-[clamp(118px,11vw,150px)] shrink-0 snap-center animate-[rail-in_0.9s_var(--ease-out-soft)_both] sm:-mx-1"
              style={{ animationDelay: `${200 + i * 70}ms` }}
            >
              <Link
                href={`/p/${item.slug}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                aria-label={`${item.title}, ${formatPrice(item.price)}`}
                className="group relative block origin-[50%_1.5%] outline-none hover:animate-sway focus-visible:animate-sway"
              >
                <div className="relative aspect-[4/5]">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    priority={i < 6}
                    sizes="150px"
                    className={`object-contain transition-[filter,opacity] duration-500 ${
                      i === active ? "" : "opacity-[.92] saturate-[.85]"
                    }`}
                  />
                </div>
                {/* Price tag on a string */}
                <span
                  aria-hidden
                  className={`absolute top-[21%] left-[58%] origin-top-left rotate-[-8deg] rounded-[5px] bg-surface px-2 py-1 text-[10.5px] font-bold whitespace-nowrap shadow-[0_3px_10px_-2px_rgb(0_0_0/0.2)] transition-transform duration-500 group-hover:rotate-[-3deg] ${
                    i % 2 ? "translate-y-3" : ""
                  }`}
                >
                  <span className="absolute top-1/2 -left-[3px] h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-canvas ring-1 ring-line" />
                  {formatPrice(item.price)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div aria-hidden className="mx-auto -mt-4 h-6 w-[80%] rounded-[50%] bg-ink/[.06] blur-xl" />
      </div>

      {current && (
        <div className="mx-auto max-w-xl px-4 pt-6 pb-14 text-center md:pb-20" aria-live="polite">
          <div key={current.slug} className="animate-fade-up">
            <p className="font-display text-2xl">{current.title}</p>
            <p className="mt-1.5 text-sm text-stone">
              {current.colours.length > 1
                ? `${current.colours.length} colours`
                : current.colours[0]}
              , from {formatPrice(current.price)}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/p/${current.slug}`} className="btn btn-dark">
              View product
            </Link>
            <Link href="/shop" className="btn btn-light">
              Shop everything <ArrowRight size={16} strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
