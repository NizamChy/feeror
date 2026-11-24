import Link from "next/link";
import type { Gender, ProductSort } from "@ferror/core/catalog";
import { cachedFilterValues, cachedProducts } from "@/lib/data";
import { ProductCard, swatchColour } from "./product-card";

export type ShopSearchParams = Record<string, string | string[] | undefined>;

const GENDERS: Gender[] = ["men", "women", "unisex", "kids"];
const SORTS: { value: ProductSort; label: string }[] = [
  { value: "new", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

/** Filters + grid. Reads searchParams, so render it inside <Suspense>. */
export async function ProductGrid({
  basePath,
  categorySlug,
  searchParams,
}: {
  basePath: string;
  categorySlug?: string;
  searchParams: Promise<ShopSearchParams>;
}) {
  const sp = await searchParams;
  const gender = GENDERS.find((g) => g === one(sp.gender));
  const sort = SORTS.find((s) => s.value === one(sp.sort))?.value ?? "new";
  const size = one(sp.size);
  const colour = one(sp.colour);
  const q = one(sp.q)?.slice(0, 60);

  const [products, values] = await Promise.all([
    cachedProducts({ categorySlug, gender, size, colour, q, sort }),
    cachedFilterValues(),
  ]);

  const href = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const merged = { gender, sort: sort === "new" ? undefined : sort, size, colour, q, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) next.set(k, v);
    const s = next.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  const chip = (active: boolean) =>
    `border px-3 py-1.5 text-xs transition ${active ? "border-ink bg-ink text-bone" : "border-line hover:border-ink"}`;

  return (
    <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
      <aside className="space-y-8 text-sm">
        <form action={basePath} className="flex">
          {gender && <input type="hidden" name="gender" value={gender} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="Search"
            className="w-full border border-line bg-white px-3 py-2 outline-none focus:border-ink"
          />
        </form>
        {!categorySlug && (
          <div>
            <p className="mb-3 text-xs tracking-widest text-stone uppercase">Department</p>
            <div className="flex flex-wrap gap-2">
              <Link href={href({ gender: undefined })} className={chip(!gender)}>
                All
              </Link>
              {(["men", "women"] as const).map((g) => (
                <Link key={g} href={href({ gender: g })} className={`${chip(gender === g)} capitalize`}>
                  {g}
                </Link>
              ))}
            </div>
          </div>
        )}
        <div>
          <p className="mb-3 text-xs tracking-widest text-stone uppercase">Size</p>
          <div className="flex flex-wrap gap-2">
            {values.sizes.map((s) => (
              <Link key={s} href={href({ size: size === s ? undefined : s })} className={chip(size === s)}>
                {s}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-3 text-xs tracking-widest text-stone uppercase">Colour</p>
          <div className="flex flex-wrap gap-2">
            {values.colours.map((c) => (
              <Link
                key={c}
                href={href({ colour: colour === c ? undefined : c })}
                className={`${chip(colour === c)} flex items-center gap-1.5`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/15"
                  style={{ background: swatchColour(c) }}
                />
                {c}
              </Link>
            ))}
          </div>
        </div>
        {(size || colour || q || gender) && (
          <Link href={basePath} className="block text-xs underline underline-offset-4">
            Clear all filters
          </Link>
        )}
      </aside>

      <div>
        <div className="mb-6 flex items-center justify-between text-sm">
          <p className="text-stone">
            {products.length} {products.length === 1 ? "product" : "products"}
          </p>
          <div className="flex gap-4">
            {SORTS.map((s) => (
              <Link
                key={s.value}
                href={href({ sort: s.value === "new" ? undefined : s.value })}
                className={sort === s.value ? "underline underline-offset-4" : "text-stone hover:text-ink"}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
        {products.length === 0 ? (
          <p className="py-24 text-center text-stone">No products match these filters.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 3} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:ml-[260px]">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="aspect-[4/5] animate-pulse bg-paper" />
      ))}
    </div>
  );
}
