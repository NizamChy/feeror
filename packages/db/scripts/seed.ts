/**
 * Seeds demo catalogue data and writes placeholder product illustrations.
 * Usage: npm run db:seed            (skips if products already exist)
 *        npm run db:seed -- --reset (deletes catalogue + orders first)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { CATEGORIES, COLOURS, PRODUCTS, slugify } from "./seed-data.ts";
import { illustration } from "./illustrations.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
config({ path: resolve(root, ".env"), quiet: true });

const { db, schema, sql } = await import("../src/index.ts");


async function main() {
  const reset = process.argv.includes("--reset");
  const existing = await db.select({ n: sql<number>`count(*)::int` }).from(schema.products);
  if ((existing[0]?.n ?? 0) > 0 && !reset) {
    console.log("Products already exist. Run with --reset to reseed.");
    return;
  }
  if (reset) {
    await db.execute(
      sql`truncate orders, order_items, order_events, payments, shipments, inventory_movements, collection_products, collections, product_images, product_variants, product_options, products, size_guides, categories cascade`,
    );
  }

  const cats = await db.insert(schema.categories).values(CATEGORIES).returning();
  const catId = (slug: string) => cats.find((c) => c.slug === slug)!.id;

  const [tops, bottoms] = await db
    .insert(schema.sizeGuides)
    .values([
      {
        name: "Tops (inches)",
        table: {
          unit: "inch",
          columns: ["Size", "Chest", "Length", "Shoulder"],
          rows: [
            ["XS", "36", "26", "16"],
            ["S", "38", "27", "17"],
            ["M", "40", "28", "18"],
            ["L", "42", "29", "19"],
            ["XL", "44", "30", "20"],
            ["XXL", "46", "31", "21"],
          ],
        },
        notes: "Measured flat on the garment. Allow 2–4 inches of ease for a regular fit.",
      },
      {
        name: "Bottoms (inches)",
        table: {
          unit: "inch",
          columns: ["Size", "Waist", "Hip", "Inseam"],
          rows: [
            ["XS / 28", "28", "36", "29"],
            ["S / 30", "30", "38", "30"],
            ["M / 32", "32", "40", "31"],
            ["L / 34", "34", "42", "31"],
            ["XL / 36", "36", "44", "32"],
          ],
        },
        notes: "Waist is measured at the waistband, relaxed.",
      },
    ])
    .returning();

  const outDirs = ["apps/web/public/seed", "apps/admin/public/seed"].map((d) => resolve(root, d));
  for (const d of outDirs) mkdirSync(d, { recursive: true });

  let n = 0;
  for (const p of PRODUCTS) {
    n++;
    const slug = slugify(p.title) + (p.gender === "women" ? "-women" : "");
    const [product] = await db
      .insert(schema.products)
      .values({
        title: p.title,
        slug,
        description: p.description,
        categoryId: catId(p.category),
        sizeGuideId: p.guide === "tops" ? tops!.id : bottoms!.id,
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

  const [collection] = await db
    .insert(schema.collections)
    .values({
      title: "Winter Edit",
      slug: "winter-edit",
      description: "Layers and heavyweights for the cool season.",
    })
    .returning();
  const winter = await db.query.products.findMany({
    where: (pr, { inArray }) =>
      inArray(pr.slug, ["fleece-hoodie", "utility-overshirt", "heavyweight-essential-tee"]),
  });
  await db.insert(schema.collectionProducts).values(
    winter.map((w, i) => ({ collectionId: collection!.id, productId: w.id, position: i })),
  );

  console.log(`Seeded ${CATEGORIES.length} categories and ${PRODUCTS.length} products.`);
}

await main();
process.exit(0);
