"use client";

import { Check, HandCoins, RefreshCcw, Ruler, Truck, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { formatPrice } from "@ferror/ui/money";
import { addToCartAction, type ActionState } from "@/app/actions";
import { swatchColour } from "@/components/product-card";
import { WishlistButton } from "@/components/wishlist-button";

type Variant = {
  id: string;
  options: Record<string, string>;
  price: number;
  compareAtPrice: number | null;
  stock: number;
};

export type ProductViewData = {
  slug: string;
  title: string;
  description: string | null;
  fabric: string | null;
  care: string | null;
  fitNote: string | null;
  options: { name: string; values: string[] }[];
  variants: Variant[];
  images: { url: string; alt: string | null; colour: string | null }[];
  sizeGuide: {
    name: string;
    table: { unit: string; columns: string[]; rows: string[][] };
    notes: string | null;
  } | null;
};

export function ProductView({ product }: { product: ProductViewData }) {
  const colourOpt = product.options.find((o) => o.name === "Colour");
  const sizeOpt = product.options.find((o) => o.name === "Size");
  const [colour, setColour] = useState(colourOpt?.values[0]);
  const [size, setSize] = useState<string | undefined>();
  const [guideOpen, setGuideOpen] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(addToCartAction, {});

  const variant = useMemo(
    () =>
      product.variants.find(
        (v) => (!colourOpt || v.options.Colour === colour) && (!sizeOpt || v.options.Size === size),
      ),
    [product.variants, colour, size, colourOpt, sizeOpt],
  );
  const stockFor = (s: string) =>
    product.variants.find(
      (v) => v.options.Size === s && (!colourOpt || v.options.Colour === colour),
    )?.stock ?? 0;

  const images = product.images.filter((i) => !colour || !i.colour || i.colour === colour);
  const shown = images[Math.min(imageIndex, images.length - 1)];
  const display =
    variant ?? product.variants.find((v) => v.options.Colour === colour) ?? product.variants[0];
  const off =
    display?.compareAtPrice && display.compareAtPrice > display.price
      ? Math.round((1 - display.price / display.compareAtPrice) * 100)
      : 0;

  const cta = pending
    ? "Adding…"
    : sizeOpt && !size
      ? "Select a size"
      : variant?.stock === 0
        ? "Sold out"
        : `Add to bag${display ? `, ${formatPrice(display.price)}` : ""}`;

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        {/* Gallery */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-[radial-gradient(70%_60%_at_50%_45%,#ffffff_0%,#ecebe7_100%)]">
            {shown && (
              <Image
                key={shown.url}
                src={shown.url}
                alt={shown.alt ?? product.title}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className={`animate-fade-in ${imageIndex === 0 ? "object-contain p-[8%] origin-[50%_2%] hover:animate-sway" : "object-cover"}`}
              />
            )}
            {off > 0 && (
              <span className="absolute top-5 left-5 rounded-full bg-oxide px-3 py-1 text-sm font-semibold text-surface">
                −{off}%
              </span>
            )}
            <WishlistButton
              slug={product.slug}
              title={product.title}
              size={19}
              className="absolute top-5 right-5 h-11 w-11"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((img, i) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === imageIndex}
                  className={`relative aspect-[4/5] w-20 overflow-hidden rounded-xl bg-surface transition ${
                    i === imageIndex ? "ring-2 ring-ink" : "opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    sizes="80px"
                    className={i === 0 ? "object-contain p-1.5" : "object-cover"}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 className="font-display text-[clamp(2rem,4vw,2.9rem)] leading-[1.08]">
            {product.title}
          </h1>
          {display && (
            <div className="mt-4 flex items-center gap-3">
              <span className={`text-2xl font-bold tabular-nums ${off ? "text-oxide" : ""}`}>
                {formatPrice(display.price)}
              </span>
              {off > 0 && (
                <>
                  <s className="text-stone tabular-nums">{formatPrice(display.compareAtPrice!)}</s>
                  <span className="rounded-md bg-ink px-2 py-0.5 text-xs font-bold text-surface">
                    {off}% off
                  </span>
                </>
              )}
            </div>
          )}
          {product.description && (
            <p className="mt-5 max-w-prose leading-relaxed text-ink/70">{product.description}</p>
          )}

          <div className="my-7 h-px bg-line" />

          {colourOpt && (
            <div>
              <p className="mb-3 text-sm">
                <span className="font-semibold">Colour:</span>{" "}
                <span className="text-stone">{colour}</span>
              </p>
              <div className="flex flex-wrap gap-3">
                {colourOpt.values.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={c}
                    aria-pressed={colour === c}
                    onClick={() => {
                      setColour(c);
                      setImageIndex(0);
                    }}
                    className={`grid h-12 w-12 place-items-center rounded-full transition ${
                      colour === c
                        ? "ring-2 ring-ink ring-offset-2 ring-offset-canvas"
                        : "hover:scale-105"
                    }`}
                  >
                    <span
                      className="h-10 w-10 rounded-full border border-black/10"
                      style={{ background: swatchColour(c) }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {sizeOpt && (
            <div className="mt-7">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm">
                  <span className="font-semibold">Size:</span>{" "}
                  <span className="text-stone">{size ?? "Select"}</span>
                </p>
                {product.sizeGuide && (
                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                  >
                    <Ruler size={16} strokeWidth={1.75} /> Size guide
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {sizeOpt.values.map((s) => {
                  const out = stockFor(s) === 0;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={out}
                      onClick={() => setSize(s)}
                      aria-pressed={size === s}
                      className={`h-12 min-w-14 rounded-xl border px-4 text-sm font-semibold transition ${
                        size === s
                          ? "border-ink bg-ink text-surface"
                          : "border-line bg-surface hover:border-ink"
                      } disabled:cursor-not-allowed disabled:bg-transparent disabled:text-stone/50 disabled:line-through`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 min-h-5 text-sm text-oxide">
                {variant &&
                  variant.stock > 0 &&
                  variant.stock <= 3 &&
                  `Only ${variant.stock} left in this size`}
              </p>
            </div>
          )}

          <form action={formAction} className="mt-4">
            <input type="hidden" name="variantId" value={variant?.id ?? ""} />
            <input type="hidden" name="quantity" value="1" />
            <button
              type="submit"
              disabled={!variant || variant.stock === 0 || pending}
              className="btn btn-dark h-14 w-full text-[15px]"
            >
              {cta}
            </button>
            <div role="status" className="min-h-12 pt-3 text-sm">
              {state.error && <p className="text-oxide">{state.error}</p>}
              {state.ok && <AddedNotice />}
            </div>
          </form>

          <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line text-sm sm:grid-cols-3">
            {[
              { icon: HandCoins, text: "Cash on Delivery" },
              { icon: Truck, text: "1–4 day delivery" },
              { icon: RefreshCcw, text: "7-day exchange" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 bg-surface px-4 py-3.5">
                <Icon size={18} strokeWidth={1.6} className="shrink-0" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <InfoTabs product={product} />

      {guideOpen && product.sizeGuide && (
        <SizeGuideDialog guide={product.sizeGuide} onClose={() => setGuideOpen(false)} />
      )}
    </>
  );
}

function AddedNotice() {
  return (
    <p className="flex animate-fade-up items-center gap-2">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-success text-surface">
        <Check size={14} strokeWidth={2.5} />
      </span>
      Added to your bag.
      <Link href="/bag" className="font-semibold underline underline-offset-4">
        View bag
      </Link>
    </p>
  );
}

function InfoTabs({ product }: { product: ProductViewData }) {
  const tabs = [
    product.description && { key: "details", label: "Details", body: product.description },
    (product.fabric || product.care) && {
      key: "fabric",
      label: "Fabric & care",
      body: [product.fabric, product.care].filter(Boolean).join(". "),
    },
    product.fitNote && { key: "fit", label: "Size & fit", body: product.fitNote },
    {
      key: "delivery",
      label: "Delivery & returns",
      body: "Inside Dhaka ৳70 (free over ৳2,500), 1–2 days. Outside Dhaka ৳130, 2–4 days. Cash on Delivery everywhere. Exchange within 7 days if unworn, with tags on.",
    },
  ].filter(Boolean) as { key: string; label: string; body: string }[];
  const [key, setKey] = useState(tabs[0]?.key);
  const tab = tabs.find((t) => t.key === key) ?? tabs[0];
  if (!tab) return null;

  return (
    <section className="mt-16 overflow-hidden rounded-[24px] bg-surface">
      <div
        role="tablist"
        className="no-scrollbar flex gap-8 overflow-x-auto border-b border-line bg-[#f7f6f3] px-6 md:px-8"
      >
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={t.key === tab.key}
            onClick={() => setKey(t.key)}
            className={`relative shrink-0 py-5 text-[15px] font-medium transition-colors ${
              t.key === tab.key ? "text-ink" : "text-stone hover:text-ink"
            }`}
          >
            {t.label}
            <span
              className={`absolute inset-x-0 bottom-0 h-0.5 bg-ink transition-transform duration-300 ${
                t.key === tab.key ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </button>
        ))}
      </div>
      <p
        key={tab.key}
        role="tabpanel"
        className="max-w-3xl animate-fade-in px-6 py-8 leading-relaxed text-ink/75 md:px-8"
      >
        {tab.body}
      </p>
    </section>
  );
}

function SizeGuideDialog({
  guide,
  onClose,
}: {
  guide: NonNullable<ProductViewData["sizeGuide"]>;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={guide.name}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-sm"
      />
      <div className="relative w-full max-w-lg animate-fade-up rounded-3xl bg-surface p-6 shadow-2xl md:p-8">
        <div className="mb-5 flex items-center justify-between">
          <p className="font-display text-2xl">{guide.name}</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="btn-round"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-canvas">
              <tr>
                {guide.table.columns.map((c) => (
                  <th key={c} className="px-4 py-3 font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {guide.table.rows.map((r) => (
                <tr key={r[0]} className="border-t border-line">
                  {r.map((cell, i) => (
                    <td
                      key={i}
                      className={`px-4 py-3 tabular-nums ${i === 0 ? "font-semibold" : ""}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {guide.notes && <p className="mt-4 text-sm text-stone">{guide.notes}</p>}
      </div>
    </div>
  );
}
