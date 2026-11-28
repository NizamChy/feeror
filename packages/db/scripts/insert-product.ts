/** Inserts one demo product (options, variants, images) and writes its placeholder SVGs. */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Database } from "../src/index.ts";
import { schema } from "../src/index.ts";
import { illustration } from "./illustrations.ts";
import { COLOURS, type Seed, slugify } from "./seed-data.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const outDirs = ["apps/web/public/seed", "apps/admin/public/seed"].map((d) => resolve(root, d));

export const productSlug = (p: Seed) => slugify(p.title) + (p.gender === "women" ? "-women" : "");

export async function insertProduct(
  db: Database,
  p: Seed,
  ids: { categoryId: string; sizeGuideId: string },
  n: number,
) {
  for (const d of outDirs) mkdirSync(d, { recursive: true });
  const slug = productSlug(p);
  const [product] = await db
    .insert(schema.products)
    .values({
      title: p.title,
      slug,
      description: p.description,
      categoryId: ids.categoryId,
      sizeGuideId: ids.sizeGuideId,
      gender: p.gender,
      status: "active",
      fabric: p.fabric,
      care: "Machine wash cold with similar colours. Do not tumble dry. Warm iron.",
      fitNote: p.fit,
      tags: [p.category, p.gender],
      // stagger createdAt so "new in" ordering is stable
      createdAt: new Date(Date.now() - n * 3600_000),
    })
    .returning();

  await db.insert(schema.productOptions).values([
    { productId: product!.id, name: "Size", values: p.sizes, position: 0 },
    { productId: product!.id, name: "Colour", values: p.colours, position: 1 },
  ]);

  const variants = p.colours.flatMap((colour, ci) =>
    p.sizes.map((size, si) => ({
      productId: product!.id,
      sku: `FR-${p.code}-${size}-${colour.slice(0, 3).toUpperCase()}`,
      options: { Size: size, Colour: colour },
      price: p.price * 100,
      compareAtPrice: p.compareAt ? p.compareAt * 100 : null,
      costPrice: Math.round(p.price * 0.45) * 100,
      // deterministic, with a few sold-out sizes
      stock: (n * 7 + ci * 5 + si * 3) % 13 === 0 ? 0 : ((n * 7 + ci * 5 + si * 3) % 13) + 2,
    })),
  );
  await db.insert(schema.productVariants).values(variants);

  const images = p.colours.flatMap((colour, ci) =>
    [false, true].map((alt, ai) => {
      const file = `${slug}-${slugify(colour)}${alt ? "-alt" : ""}.svg`;
      const svg = illustration(p.kind, COLOURS[colour] ?? "#888", alt);
      for (const d of outDirs) writeFileSync(resolve(d, file), svg);
      return {
        productId: product!.id,
        colour,
        url: `/seed/${file}`,
        alt: `${p.title} in ${colour}`,
        position: ci * 2 + ai,
      };
    }),
  );
  await db.insert(schema.productImages).values(images);
  console.log(`✓ ${p.title} (${variants.length} variants)`);
}
