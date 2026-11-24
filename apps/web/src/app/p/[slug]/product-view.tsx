"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { formatPrice } from "@ferror/ui/money";
import { addToCartAction, type ActionState } from "@/app/actions";

type Variant = {
  id: string;
  options: Record<string, string>;
  price: number;
  compareAtPrice: number | null;
  stock: number;
};

export type ProductViewData = {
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
  const [state, formAction, pending] = useActionState<ActionState, FormData>(addToCartAction, {});

  const variant = useMemo(
    () =>
      product.variants.find(
        (v) =>
          (!colourOpt || v.options.Colour === colour) && (!sizeOpt || v.options.Size === size),
      ),
    [product.variants, colour, size, colourOpt, sizeOpt],
  );
  const stockFor = (s: string) =>
    product.variants.find((v) => v.options.Size === s && (!colourOpt || v.options.Colour === colour))
      ?.stock ?? 0;

  const images = product.images.filter((i) => !colour || !i.colour || i.colour === colour);
  const display = variant ?? product.variants.find((v) => v.options.Colour === colour) ?? product.variants[0];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
      <div className="grid grid-cols-2 gap-2">
        {images.map((img, i) => (
          <div key={img.url} className="relative aspect-[4/5] bg-paper">
            <Image
              src={img.url}
              alt={img.alt ?? product.title}
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 30vw, 50vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <h1 className="font-display text-3xl md:text-4xl">{product.title}</h1>
        {display && (
          <p className="mt-3 text-lg tabular-nums">
            {display.compareAtPrice && display.compareAtPrice > display.price && (
              <s className="mr-2 text-stone">{formatPrice(display.compareAtPrice)}</s>
            )}
            <span className={display.compareAtPrice ? "text-oxide" : ""}>{formatPrice(display.price)}</span>
          </p>
        )}

        {colourOpt && (
          <div className="mt-8">
            <p className="mb-3 text-xs tracking-widest uppercase">
              Colour: <span className="text-stone">{colour}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {colourOpt.values.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColour(c)}
                  className={`border px-4 py-2 text-sm ${colour === c ? "border-ink" : "border-line hover:border-stone"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {sizeOpt && (
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs tracking-widest uppercase">
                Size: <span className="text-stone">{size ?? "Select"}</span>
              </p>
              {product.sizeGuide && (
                <button
                  type="button"
                  onClick={() => setGuideOpen((o) => !o)}
                  className="text-xs underline underline-offset-4"
                >
                  Size guide
                </button>
              )}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {sizeOpt.values.map((s) => {
                const out = stockFor(s) === 0;
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={out}
                    onClick={() => setSize(s)}
                    className={`border py-3 text-sm ${size === s ? "border-ink bg-ink text-bone" : "border-line hover:border-ink"} disabled:cursor-not-allowed disabled:text-stone/50 disabled:line-through`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
            {variant && variant.stock > 0 && variant.stock <= 3 && (
              <p className="mt-2 text-xs text-oxide">Only {variant.stock} left</p>
            )}
          </div>
        )}

        {guideOpen && product.sizeGuide && (
          <div className="mt-4 overflow-x-auto border border-line bg-white p-4 text-sm">
            <p className="mb-2 font-medium">{product.sizeGuide.name}</p>
            <table className="w-full text-left">
              <thead>
                <tr>
                  {product.sizeGuide.table.columns.map((c) => (
                    <th key={c} className="border-b border-line py-1.5 pr-3 font-medium">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {product.sizeGuide.table.rows.map((r) => (
                  <tr key={r[0]}>
                    {r.map((cell, i) => (
                      <td key={i} className="border-b border-line py-1.5 pr-3 tabular-nums">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {product.sizeGuide.notes && <p className="mt-2 text-xs text-stone">{product.sizeGuide.notes}</p>}
          </div>
        )}

        <form action={formAction} className="mt-8">
          <input type="hidden" name="variantId" value={variant?.id ?? ""} />
          <input type="hidden" name="quantity" value="1" />
          <button
            type="submit"
            disabled={!variant || variant.stock === 0 || pending}
            className="w-full bg-ink py-4 text-sm tracking-widest text-bone uppercase transition hover:bg-oxide disabled:cursor-not-allowed disabled:bg-stone"
          >
            {pending ? "Adding…" : !size && sizeOpt ? "Select a size" : variant?.stock === 0 ? "Sold out" : "Add to bag"}
          </button>
          <p role="status" className="mt-3 min-h-5 text-sm">
            {state.error && <span className="text-oxide">{state.error}</span>}
            {state.ok && (
              <>
                Added to your bag.{" "}
                <Link href="/bag" className="underline underline-offset-4">
                  View bag
                </Link>
              </>
            )}
          </p>
        </form>

        <div className="mt-6 divide-y divide-line border-y border-line text-sm">
          {product.description && <Detail title="Description" body={product.description} open />}
          {product.fitNote && <Detail title="Fit" body={product.fitNote} />}
          {product.fabric && <Detail title="Fabric & care" body={`${product.fabric}. ${product.care ?? ""}`} />}
          <Detail
            title="Delivery & exchange"
            body="Inside Dhaka ৳70 (free over ৳2,500), 1–2 days. Outside Dhaka ৳130, 2–4 days. Cash on Delivery available. Exchange within 7 days if unworn with tags."
          />
        </div>
      </div>
    </div>
  );
}

function Detail({ title, body, open }: { title: string; body: string; open?: boolean }) {
  return (
    <details open={open} className="group py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between">
        {title}
        <span className="text-stone transition group-open:rotate-45">+</span>
      </summary>
      <p className="mt-3 leading-relaxed text-iron">{body}</p>
    </details>
  );
}
