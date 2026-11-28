/**
 * Adds the Kids category, its size guide and kids products to an existing catalogue.
 * Additive and idempotent: nothing existing is changed; products already present are skipped.
 * Usage: node packages/db/scripts/seed-kids.ts
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { insertProduct, productSlug } from "./insert-product.ts";
import { CATEGORIES, KIDS_PRODUCTS, KIDS_SIZE_GUIDE } from "./seed-data.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
config({ path: resolve(root, ".env"), quiet: true });

const { db, schema, eq } = await import("../src/index.ts");

const kidsCat = CATEGORIES.find((c) => c.slug === "kids")!;
let category = await db.query.categories.findFirst({ where: eq(schema.categories.slug, "kids") });
if (!category) [category] = await db.insert(schema.categories).values(kidsCat).returning();

let guide = await db.query.sizeGuides.findFirst({
  where: eq(schema.sizeGuides.name, KIDS_SIZE_GUIDE.name),
});
if (!guide) [guide] = await db.insert(schema.sizeGuides).values(KIDS_SIZE_GUIDE).returning();

let added = 0;
for (const [i, p] of KIDS_PRODUCTS.entries()) {
  const exists = await db.query.products.findFirst({
    where: eq(schema.products.slug, productSlug(p)),
  });
  if (exists) {
    console.log(`- ${p.title} already exists, skipped`);
    continue;
  }
  await insertProduct(db, p, { categoryId: category!.id, sizeGuideId: guide!.id }, i);
  added++;
}
console.log(`Kids: category ready, ${added} products added.`);
process.exit(0);
