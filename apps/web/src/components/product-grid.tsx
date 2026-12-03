import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import type { Gender, ProductSort } from "@feeror/core/catalog";
import { cachedFilterValues, cachedProducts } from "@/lib/data";
import { ProductCard, swatchColour } from "./product-card";
import { SortSelect } from "./sort-select";

export type ShopSearchParams = Record<string, string | string[] | undefined>;

const GENDERS: Gender[] = ["men", "women", "unisex", "kids"];
const SORTS: { value: ProductSort; label: string }[] = [
  { value: "new", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

const PAGE_SIZE = 24;
const MAX_PAGES = 20;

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
  const page = Math.min(MAX_PAGES, Math.max(1, Math.trunc(Number(one(sp.page))) || 1));

  // Fetch one extra row to know whether a "Show more" link is needed.
  const [rows, values] = await Promise.all([
    cachedProducts({ categorySlug, gender, size, colour, q, sort, limit: page * PAGE_SIZE + 1 }),
    cachedFilterValues({ categorySlug, gender }),
  ]);
  const hasMore = rows.length > page * PAGE_SIZE;
  const products = hasMore ? rows.slice(0, page * PAGE_SIZE) : rows;

  const href = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const merged = { gender, sort: sort === "new" ? undefined : sort, size, colour, q, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) next.set(k, v);
    const s = next.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  const active = [
    gender && {
      label: { men: "Men", women: "Women", kids: "Kids", unisex: "Unisex" }[gender],
      clear: { gender: undefined },
    },
    size && { label: `Size ${size}`, clear: { size: undefined } },
    colour && { label: colour, clear: { colour: undefined } },
    q && { label: `“${q}”`, clear: { q: undefined } },
  ].filter(Boolean) as { label: string; clear: Record<string, undefined> }[];

  const filters = (
    <div className="space-y-8 text-sm">
      <form action={basePath} role="search" className="relative">
        {/* Keep the other filters when searching. */}
        {gender && <input type="hidden" name="gender" value={gender} />}
        {size && <input type="hidden" name="size" value={size} />}
        {colour && <input type="hidden" name="colour" value={colour} />}
        {sort !== "new" && <input type="hidden" name="sort" value={sort} />}
        <Search
          size={16}
          strokeWidth={1.75}
          className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone"
        />
        <input
          name="q"
          defaultValue={q}
          placeholder="Search products"
          className="field pl-10"
          aria-label="Search products"
          type="search"
          enterKeyHint="search"
        />
      </form>
      {!categorySlug && (
        <FilterGroup title="Department">
          <Link href={href({ gender: undefined })} className="chip" data-active={!gender}>
            All
          </Link>
          {(["men", "women", "kids"] as const).map((g) => (
            <Link
              key={g}
              href={href({ gender: g })}
              className="chip capitalize"
              data-active={gender === g}
            >
              {g}
            </Link>
          ))}
        </FilterGroup>
      )}
      <FilterGroup title="Size">
        {values.sizes.map((s) => (
          <Link
            key={s}
            href={href({ size: size === s ? undefined : s })}
            className="chip min-w-11 justify-center"
            data-active={size === s}
          >
            {s}
          </Link>
        ))}
      </FilterGroup>
      <FilterGroup title="Colour">
        {values.colours.map((c) => (
          <Link
            key={c}
            href={href({ colour: colour === c ? undefined : c })}
            className="chip"
            data-active={colour === c}
          >
            <span
              className="h-3.5 w-3.5 rounded-full border border-black/15"
              style={{ background: swatchColour(c) }}
            />
            {c}
          </Link>
        ))}
      </FilterGroup>
      {active.length > 0 && (
        <Link
          href={basePath}
          className="inline-block text-sm font-semibold underline underline-offset-4"
        >
          Clear all filters
        </Link>
      )}
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block">
        <p className="mb-6 font-display text-2xl">Filters</p>
        {filters}
      </aside>

      <div className="min-w-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-stone">
            <span className="font-semibold text-ink">
              {products.length}
              {hasMore && "+"}
            </span>{" "}
            {products.length === 1 ? "product" : "products"}
          </p>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <details className="group relative lg:hidden">
              <summary className="chip cursor-pointer list-none py-2.5">
                <SlidersHorizontal size={15} strokeWidth={1.75} /> Filters
                {active.length > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] text-surface">
                    {active.length}
                  </span>
                )}
              </summary>
              <div className="absolute right-0 z-30 mt-2 max-h-[70vh] w-[min(calc(100vw-2rem),360px)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-5 shadow-xl sm:left-0 sm:right-auto">
                {filters}
              </div>
            </details>
            <SortSelect
              options={SORTS}
              value={sort}
              hrefs={Object.fromEntries(
                SORTS.map((s) => [
                  s.value,
                  href({ sort: s.value === "new" ? undefined : s.value }),
                ]),
              )}
            />
          </div>
        </div>

        {active.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {active.map((a) => (
              <Link
                key={a.label}
                href={href(a.clear)}
                className="chip bg-mist py-1.5"
                aria-label={`Remove filter ${a.label}`}
              >
                {a.label} <X size={13} strokeWidth={2} />
              </Link>
            ))}
          </div>
        )}

        {products.length === 0 ? (
          <div className="rounded-3xl bg-surface px-6 py-24 text-center">
            <p className="font-display text-3xl">Nothing matches yet</p>
            <p className="mt-2 text-stone">
              Try removing a filter or searching for something broader.
            </p>
            <Link href={basePath} className="btn btn-dark mt-6">
              Clear filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 3} />
            ))}
          </div>
        )}
        {hasMore && (
          <div className="mt-12 text-center">
            <Link href={href({ page: String(page + 1) })} scroll={false} className="btn btn-light">
              Show more
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 font-semibold">{title}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:ml-[290px]">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-surface" />
          <div className="mt-4 h-4 w-2/3 animate-pulse rounded-full bg-mist" />
          <div className="mt-2 h-4 w-1/3 animate-pulse rounded-full bg-mist" />
        </div>
      ))}
    </div>
  );
}
