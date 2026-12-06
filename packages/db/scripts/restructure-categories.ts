/**
 * Turns the flat starter categories into a Men / Women / Kids tree for the mega menu:
 *   Men   › Shirts, T-Shirts, Panjabi, Trousers, Outerwear   (existing categories, re-parented)
 *   Women › Tops, Kurti, Trousers                             (women's products moved here)
 *   Kids  › Tops & Tees, Bottoms, Panjabi, Dresses            (kids products moved by type)
 * Existing slugs and URLs (/c/shirts, /c/kids, …) keep working. Idempotent: categories are
 * matched by slug, so running it twice changes nothing. Categories it doesn't know are left alone.
 *
 * Usage: node packages/db/scripts/restructure-categories.ts            (dry run: prints the plan)
 *        node packages/db/scripts/restructure-categories.ts --apply    (writes the changes)
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
config({ path: resolve(root, ".env"), quiet: true });

const { db, schema, eq, and, inArray } = await import("../src/index.ts");
const apply = process.argv.includes("--apply");
const { categories, products } = schema;

type Spec = { slug: string; name: string; sortOrder: number; children?: Spec[] };
const TREE: Spec[] = [
  {
    slug: "men",
    name: "Men",
    sortOrder: 1,
    children: [
      { slug: "shirts", name: "Shirts", sortOrder: 1 },
      { slug: "t-shirts", name: "T-Shirts", sortOrder: 2 },
      { slug: "panjabi", name: "Panjabi", sortOrder: 3 },
      { slug: "trousers", name: "Trousers", sortOrder: 4 },
      { slug: "outerwear", name: "Outerwear", sortOrder: 5 },
    ],
  },
  {
    slug: "women",
    name: "Women",
    sortOrder: 2,
    children: [
      { slug: "women-tops", name: "Tops", sortOrder: 1 },
      { slug: "kurti", name: "Kurti", sortOrder: 2 },
      { slug: "women-trousers", name: "Trousers", sortOrder: 3 },
    ],
  },
  {
    slug: "kids",
    name: "Kids",
    sortOrder: 3,
    children: [
      { slug: "kids-tops", name: "Tops & Tees", sortOrder: 1 },
      { slug: "kids-bottoms", name: "Bottoms", sortOrder: 2 },
      { slug: "kids-panjabi", name: "Panjabi", sortOrder: 3 },
      { slug: "kids-dresses", name: "Dresses", sortOrder: 4 },
    ],
  },
];

/** Women's products sitting in a men's category move to the women's one. */
const WOMEN_MOVES: Record<string, string> = {
  shirts: "women-tops",
  "t-shirts": "women-tops",
  trousers: "women-trousers",
};
/** Kids products move out of the bare Kids category by a keyword in their slug. */
const KIDS_MOVES: [RegExp, string][] = [
  [/tee|hoodie|shirt|top/, "kids-tops"],
  [/jogger|trouser|short|pant/, "kids-bottoms"],
  [/panjabi/, "kids-panjabi"],
  [/frock|dress/, "kids-dresses"],
];

const log = (s: string) => console.log(`${apply ? "" : "[dry run] "}${s}`);
const bySlug = new Map(
  (await db.query.categories.findMany()).map((c) => [c.slug, c] as [string, typeof c]),
);

async function ensure(spec: Spec, parentId: string | null): Promise<string> {
  const existing = bySlug.get(spec.slug);
  if (existing) {
    if (existing.parentId !== parentId) {
      log(
        `move "${existing.name}" (/c/${spec.slug}) under ${parentId ? "its new parent" : "top level"}`,
      );
      if (apply)
        await db
          .update(categories)
          .set({ parentId, sortOrder: spec.sortOrder })
          .where(eq(categories.id, existing.id));
    }
    return existing.id;
  }
  log(`create "${spec.name}" (/c/${spec.slug})`);
  if (!apply) return `new:${spec.slug}`;
  const [row] = await db
    .insert(categories)
    .values({ slug: spec.slug, name: spec.name, sortOrder: spec.sortOrder, parentId })
    .returning();
  bySlug.set(spec.slug, row!);
  return row!.id;
}

const ids = new Map<string, string>();
for (const top of TREE) {
  const id = await ensure(top, null);
  ids.set(top.slug, id);
  for (const child of top.children ?? []) ids.set(child.slug, await ensure(child, id));
}

async function move(
  fromSlug: string,
  toSlug: string,
  where: (p: { slug: string; gender: string }) => boolean,
) {
  const from = bySlug.get(fromSlug);
  const to = ids.get(toSlug);
  if (!from || !to) return;
  const rows = (
    await db.query.products.findMany({
      where: eq(products.categoryId, from.id),
      columns: { id: true, slug: true, gender: true, title: true },
    })
  ).filter(where);
  if (rows.length === 0) return;
  log(
    `move ${rows.length} product(s) /c/${fromSlug} → /c/${toSlug}: ${rows.map((r) => r.title).join(", ")}`,
  );
  if (apply && !to.startsWith("new:"))
    await db
      .update(products)
      .set({ categoryId: to })
      .where(
        and(
          eq(products.categoryId, from.id),
          inArray(
            products.id,
            rows.map((r) => r.id),
          ),
        ),
      );
}

for (const [from, to] of Object.entries(WOMEN_MOVES))
  await move(from, to, (p) => p.gender === "women");
for (const [pattern, to] of KIDS_MOVES) await move("kids", to, (p) => pattern.test(p.slug));

console.log(
  apply
    ? "Done. Refresh the storefront cache (save any category in admin)."
    : "Nothing written. Re-run with --apply to make these changes.",
);
process.exit(0);
