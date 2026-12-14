"use client";

import {
  Check,
  ChevronDown,
  HandCoins,
  Minus,
  Plus,
  RefreshCcw,
  Ruler,
  Truck,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { formatPrice } from "@feeror/ui/money";
import { addToCartAction, type ActionState } from "@/app/actions";
import { swatchColour } from "@/components/product-card";
import { WishlistButton } from "@/components/wishlist-button";
import { useOverlay } from "@/lib/use-overlay";
import { Gallery } from "./gallery";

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

const MAX_QTY = 10;

export function ProductView({ product }: { product: ProductViewData }) {
  const router = useRouter();
  const colourOpt = product.options.find((o) => o.name === "Colour");
  const sizeOpt = product.options.find((o) => o.name === "Size");
  const [colour, setColour] = useState(colourOpt?.values[0]);
  const [size, setSize] = useState<string | undefined>();
  const [qtyWanted, setQty] = useState(1);
  const [guideOpen, setGuideOpen] = useState(false);
  const closeGuide = useCallback(() => setGuideOpen(false), []);
  const [imageIndex, setImageIndex] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const [barVisible, setBarVisible] = useState(false);

  // "Buy it now" adds to the bag like "Add to bag", then goes straight to checkout.
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    async (prev, formData) => {
      const result = await addToCartAction(prev, formData);
      if (result.ok && formData.get("intent") === "buy") router.push("/checkout");
      return result;
    },
    {},
  );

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
  const maxQty = Math.max(1, Math.min(MAX_QTY, variant?.stock ?? MAX_QTY));
  // Never ask for more than the chosen variant has in stock.
  const qty = Math.min(qtyWanted, maxQty);

  // Show the bottom bar once the main buttons have scrolled up out of view.
  useEffect(() => {
    const el = formRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) =>
      setBarVisible(!e!.isIntersecting && e!.boundingClientRect.top < 0),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const images = product.images.filter((i) => !colour || !i.colour || i.colour === colour);
  const display =
    variant ?? product.variants.find((v) => v.options.Colour === colour) ?? product.variants[0];
  const off =
    display?.compareAtPrice && display.compareAtPrice > display.price
      ? Math.round((1 - display.price / display.compareAtPrice) * 100)
      : 0;
  const soldOut = variant?.stock === 0;
  const canBuy = !!variant && !soldOut && !pending;
  const addLabel = soldOut ? "Sold out" : sizeOpt && !size ? "Select a size" : "Add to bag";

  const pickVariant = (id: string) => {
    const v = product.variants.find((x) => x.id === id);
    if (!v) return;
    if (colourOpt && v.options.Colour !== colour) {
      setColour(v.options.Colour);
      setImageIndex(0);
    }
    if (sizeOpt) setSize(v.options.Size);
  };
  const variantLabel = (v: Variant) =>
    product.options
      .map((o) => v.options[o.name])
      .filter(Boolean)
      .join(" / ");

  const label = "text-[15px] text-ink/80";

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14 xl:gap-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Gallery
            images={images}
            title={product.title}
            index={imageIndex}
            onIndex={setImageIndex}
            badge={
              off > 0 && (
                <span className="pointer-events-none absolute top-4 left-4 bg-oxide px-2.5 py-1 text-xs font-semibold tracking-wide text-surface">
                  −{off}%
                </span>
              )
            }
          />
        </div>

        <div className="lg:max-w-[560px] lg:pt-2">
          <h1 className="text-[clamp(1.6rem,2.6vw,2.15rem)] leading-tight font-normal">
            {product.title}
          </h1>
          {display && (
            <div className="mt-4 flex flex-wrap items-center gap-3 text-[clamp(1.2rem,1.8vw,1.45rem)] tabular-nums">
              <span className={off ? "text-oxide" : ""}>{formatPrice(display.price)}</span>
              {off > 0 && (
                <>
                  <s className="text-base text-stone">{formatPrice(display.compareAtPrice!)}</s>
                  <span className="bg-ink px-2 py-0.5 text-xs font-semibold tracking-wide text-surface uppercase">
                    Sale
                  </span>
                </>
              )}
            </div>
          )}

          {colourOpt && (
            <fieldset className="mt-7">
              <legend className={`${label} mb-3`}>
                Colour: <span className="text-ink">{colour}</span>
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {colourOpt.values.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={c}
                    title={c}
                    aria-pressed={colour === c}
                    onClick={() => {
                      setColour(c);
                      setImageIndex(0);
                    }}
                    className={`grid h-11 w-11 place-items-center border transition ${
                      colour === c ? "border-ink" : "border-transparent hover:border-line"
                    }`}
                  >
                    <span
                      className="h-8 w-8 border border-black/10"
                      style={{ background: swatchColour(c) }}
                    />
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {sizeOpt && (
            <fieldset className="mt-6">
              <legend className={`${label} mb-2`}>
                Size: <span className="text-ink">{size ?? "Select"}</span>
              </legend>
              {product.sizeGuide && (
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="mb-3 flex items-center gap-1.5 text-sm tracking-wide underline underline-offset-4 hover:text-oxide"
                >
                  <Ruler size={16} strokeWidth={1.75} /> Size chart
                </button>
              )}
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
                      className={`h-11 min-w-11 border px-3.5 text-[15px] transition ${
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
            </fieldset>
          )}

          <form ref={formRef} action={formAction} className="mt-4">
            <input type="hidden" name="variantId" value={variant?.id ?? ""} />
            <p className="mb-2 text-sm tracking-[0.12em] text-ink/80 uppercase">Quantity</p>
            <QtyStepper value={qty} max={maxQty} onChange={setQty} name="quantity" />

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                name="intent"
                value="add"
                disabled={!canBuy}
                className="h-[52px] flex-1 border border-ink text-[15px] tracking-[0.2em] uppercase transition-colors hover:bg-ink hover:text-surface disabled:cursor-not-allowed disabled:border-line disabled:text-stone disabled:hover:bg-transparent"
              >
                {pending ? "Adding…" : addLabel}
              </button>
              <WishlistButton
                slug={product.slug}
                title={product.title}
                size={19}
                className="h-[52px] w-[52px] shrink-0 !rounded-none border border-line !shadow-none hover:!scale-100 hover:border-ink"
              />
            </div>
            <button
              type="submit"
              name="intent"
              value="buy"
              disabled={!canBuy}
              className="mt-3 h-[52px] w-full bg-ink text-[15px] tracking-[0.12em] text-surface uppercase transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Buy it now
            </button>
            <div role="status" className="min-h-10 pt-3 text-sm">
              {state.error && <p className="text-danger">{state.error}</p>}
              {state.ok && <AddedNotice />}
            </div>
          </form>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/75">
            {[
              { icon: HandCoins, text: "Cash on Delivery" },
              { icon: Truck, text: "1–4 day delivery" },
              { icon: RefreshCcw, text: "7-day exchange" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon size={17} strokeWidth={1.6} className="shrink-0" />
                {text}
              </li>
            ))}
          </ul>

          <Details product={product} />
        </div>
      </div>

      <StickyBar
        visible={barVisible}
        image={images[0]?.url}
        title={product.title}
        variants={product.variants}
        selected={variant?.id ?? ""}
        onSelect={pickVariant}
        labelFor={variantLabel}
        qty={qty}
        maxQty={maxQty}
        onQty={setQty}
        formAction={formAction}
        pending={pending}
        canBuy={canBuy}
      />

      {guideOpen && product.sizeGuide && (
        <SizeGuideDialog guide={product.sizeGuide} onClose={closeGuide} />
      )}
    </>
  );
}

function QtyStepper({
  value,
  max,
  onChange,
  name,
  compact,
}: {
  value: number;
  max: number;
  onChange: (n: number) => void;
  name?: string;
  compact?: boolean;
}) {
  const btn =
    "grid h-full w-11 place-items-center text-ink/70 transition-colors hover:text-ink disabled:text-stone/40";
  return (
    <div className={`inline-flex items-center border border-line ${compact ? "h-11" : "h-[52px]"}`}>
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
        className={btn}
      >
        <Minus size={15} strokeWidth={1.75} />
      </button>
      <input
        name={name}
        aria-label="Quantity"
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/\D/g, ""), 10);
          onChange(Number.isNaN(n) ? 1 : Math.min(max, Math.max(1, n)));
        }}
        className="h-full w-10 bg-transparent text-center tabular-nums outline-none"
      />
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={btn}
      >
        <Plus size={15} strokeWidth={1.75} />
      </button>
    </div>
  );
}

function StickyBar({
  visible,
  image,
  title,
  variants,
  selected,
  onSelect,
  labelFor,
  qty,
  maxQty,
  onQty,
  formAction,
  pending,
  canBuy,
}: {
  visible: boolean;
  image: string | undefined;
  title: string;
  variants: Variant[];
  selected: string;
  onSelect: (id: string) => void;
  labelFor: (v: Variant) => string;
  qty: number;
  maxQty: number;
  onQty: (n: number) => void;
  formAction: (fd: FormData) => void;
  pending: boolean;
  canBuy: boolean;
}) {
  return (
    <div
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md transition-transform duration-300 ease-[var(--ease-out-soft)] ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <form
        action={formAction}
        className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-8"
      >
        <input type="hidden" name="variantId" value={selected} />
        <input type="hidden" name="quantity" value={qty} />
        {image && (
          <div className="relative hidden aspect-[4/5] w-11 shrink-0 overflow-hidden bg-mist sm:block">
            <Image src={image} alt="" fill sizes="44px" className="object-cover" />
          </div>
        )}
        <p className="mr-auto hidden min-w-0 truncate text-[15px] md:block">{title}</p>
        <div className="relative min-w-0 flex-1 md:w-64 md:flex-none">
          <select
            aria-label="Choose an option"
            value={selected}
            onChange={(e) => onSelect(e.target.value)}
            className="h-11 w-full appearance-none truncate border border-line bg-surface pr-9 pl-3 text-sm"
          >
            <option value="" disabled>
              Select options
            </option>
            {variants.map((v) => (
              <option key={v.id} value={v.id} disabled={v.stock === 0}>
                {labelFor(v)} – {formatPrice(v.price)}
                {v.stock === 0 ? " (sold out)" : ""}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-stone"
          />
        </div>
        <div className="hidden sm:block">
          <QtyStepper value={qty} max={maxQty} onChange={onQty} compact />
        </div>
        <button
          type="submit"
          disabled={!canBuy}
          className="h-11 shrink-0 bg-ink px-5 text-sm tracking-[0.12em] text-surface uppercase transition-opacity hover:opacity-85 disabled:opacity-40 sm:px-8"
        >
          {pending ? "Adding…" : "Add to bag"}
        </button>
      </form>
    </div>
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

/** Collapsible sections under the buttons; the description starts open. */
function Details({ product }: { product: ProductViewData }) {
  const sections = [
    product.description && { key: "description", label: "Description", body: product.description },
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

  return (
    <div className="mt-8 border-t border-line">
      {sections.map((s, n) => (
        <details key={s.key} open={n === 0} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[17px] tracking-[0.08em] [&::-webkit-details-marker]:hidden">
            {s.label}
            <ChevronDown
              size={18}
              strokeWidth={1.75}
              className="transition-transform duration-300 group-open:rotate-180"
            />
          </summary>
          <p className="pb-6 leading-relaxed whitespace-pre-line text-ink/75">{s.body}</p>
        </details>
      ))}
    </div>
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
  useOverlay(true, onClose);
  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4 text-ink"
      role="dialog"
      aria-modal="true"
      aria-label={guide.name}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 h-full w-full animate-fade-in bg-ink/40 backdrop-blur-sm"
      />
      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-lg animate-fade-up overflow-y-auto overscroll-contain rounded-3xl bg-surface p-6 shadow-2xl md:p-8">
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
    </div>,
    document.body,
  );
}
