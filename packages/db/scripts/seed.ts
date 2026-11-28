/**
 * Seeds demo catalogue data and writes placeholder product illustrations.
 * Usage: npm run db:seed            (skips if products already exist)
 *        npm run db:seed -- --reset (deletes catalogue + orders first)
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { insertProduct } from "./insert-product.ts";
import { CATEGORIES, KIDS_PRODUCTS, KIDS_SIZE_GUIDE, PRODUCTS } from "./seed-data.ts";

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

  const [tops, bottoms, kids] = await db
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
      KIDS_SIZE_GUIDE,
    ])
    .returning();

  const all = [...PRODUCTS, ...KIDS_PRODUCTS];
  const guideId = { tops: tops!.id, bottoms: bottoms!.id, kids: kids!.id };
  for (const [i, p] of all.entries()) {
    await insertProduct(
      db,
      p,
      { categoryId: catId(p.category), sizeGuideId: guideId[p.guide] },
      i + 1,
    );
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
  await db
    .insert(schema.collectionProducts)
    .values(winter.map((w, i) => ({ collectionId: collection!.id, productId: w.id, position: i })));

  console.log(`Seeded ${CATEGORIES.length} categories and ${all.length} products.`);
}

await main();
process.exit(0);
