/**
 * Seeds demo catalogue data and writes placeholder product illustrations.
 * Usage: npm run db:seed            (skips if products already exist)
 *        npm run db:seed -- --reset (deletes catalogue + orders first)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
config({ path: resolve(root, ".env"), quiet: true });

const { db, schema, sql } = await import("../src/index.ts");

type Kind = "tee" | "shirt" | "panjabi" | "trousers" | "kurti" | "hoodie" | "jacket";

const COLOURS: Record<string, string> = {
  White: "#F7F6F2",
  Bone: "#E6DFD0",
  Sand: "#D8C7A6",
  Sky: "#A9C1D9",
  Navy: "#1F2B44",
  Black: "#151515",
  Iron: "#2B2D2F",
  Charcoal: "#3A3B3D",
  Stone: "#8A857C",
  Khaki: "#B49F78",
  Olive: "#5B5E3A",
  Oxide: "#A4442A",
  Maroon: "#5E1F24",
  Indigo: "#2F3A6B",
  Gold: "#B8955A",
};

const SHAPES: Record<Kind, string> = {
  tee: "M150 95 L95 118 L55 200 L105 222 L130 182 L130 430 L270 430 L270 182 L295 222 L345 200 L305 118 L250 95 Q200 128 150 95 Z",
  shirt:
    "M150 90 L95 115 L60 330 L100 338 L130 190 L128 440 L272 440 L270 190 L300 338 L340 330 L305 115 L250 90 L200 140 Z",
  panjabi:
    "M155 85 L100 110 L65 340 L105 348 L132 190 L120 470 L280 470 L268 190 L295 348 L335 340 L300 110 L245 85 Q200 112 155 85 Z",
  kurti:
    "M158 88 L112 108 L88 250 L122 258 L138 175 L112 465 L288 465 L262 175 L278 258 L312 250 L288 108 L242 88 Q200 130 158 88 Z",
  trousers: "M128 70 L272 70 L292 460 L222 460 L200 175 L178 460 L108 460 Z",
  hoodie:
    "M150 100 Q200 40 250 100 L305 120 L345 350 L300 360 L275 200 L275 440 L125 440 L125 200 L100 360 L55 350 L95 120 Z",
  jacket:
    "M148 88 L92 112 L58 360 L102 368 L128 195 L126 448 L274 448 L272 195 L298 368 L342 360 L308 112 L252 88 L200 120 Z",
};

function illustration(kind: Kind, colourHex: string, alt: boolean): string {
  const bg = alt ? "#2B2D2F" : "#EDE9E1";
  const detail =
    kind === "shirt" || kind === "jacket"
      ? `<path d="M200 140 V440" stroke="rgba(0,0,0,.18)" stroke-width="2"/>${[180, 230, 280, 330, 380].map((y) => `<circle cx="207" cy="${y}" r="3" fill="rgba(0,0,0,.25)"/>`).join("")}`
      : kind === "panjabi" || kind === "kurti"
        ? `<path d="M200 108 V230" stroke="rgba(0,0,0,.22)" stroke-width="2"/>`
        : kind === "trousers"
          ? `<path d="M128 92 H272" stroke="rgba(0,0,0,.2)" stroke-width="3"/>`
          : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="${bg}"/><ellipse cx="200" cy="485" rx="120" ry="8" fill="rgba(0,0,0,.08)"/><path d="${SHAPES[kind]}" fill="${colourHex}" stroke="rgba(0,0,0,.12)" stroke-width="2"/>${detail}</svg>`;
}

const TOP_SIZES = ["S", "M", "L", "XL", "XXL"];
const WOMEN_SIZES = ["XS", "S", "M", "L", "XL"];
const WAIST = ["30", "32", "34", "36"];

type Seed = {
  title: string;
  code: string;
  category: string;
  gender: "men" | "women" | "unisex";
  kind: Kind;
  price: number; // taka
  compareAt?: number;
  colours: string[];
  sizes: string[];
  fabric: string;
  fit: string;
  description: string;
  guide: "tops" | "bottoms";
};

const PRODUCTS: Seed[] = [
  { title: "Oxford Cotton Shirt", code: "OXF", category: "shirts", gender: "men", kind: "shirt", price: 2190, compareAt: 2490, colours: ["White", "Sky", "Navy"], sizes: TOP_SIZES, fabric: "100% cotton Oxford, 140 GSM", fit: "Regular fit. Model is 5'10\" and wears M.", description: "A wardrobe anchor in breathable Oxford cotton, with a button-down collar and a softly structured body that only gets better with wear.", guide: "tops" },
  { title: "Linen Camp-Collar Shirt", code: "LCC", category: "shirts", gender: "men", kind: "shirt", price: 2490, colours: ["Bone", "Olive"], sizes: TOP_SIZES, fabric: "100% linen", fit: "Relaxed fit with a straight hem.", description: "Cut from airy linen for humid afternoons, with an open camp collar and a relaxed drape.", guide: "tops" },
  { title: "Heavyweight Essential Tee", code: "HET", category: "t-shirts", gender: "unisex", kind: "tee", price: 990, colours: ["Black", "Bone", "Oxide"], sizes: TOP_SIZES, fabric: "100% combed cotton, 220 GSM", fit: "Boxy fit. Size down for a closer fit.", description: "Dense, smooth combed cotton that holds its shape wash after wash. The tee everything else is built around.", guide: "tops" },
  { title: "Pocket Tee", code: "PKT", category: "t-shirts", gender: "men", kind: "tee", price: 890, colours: ["Iron", "White"], sizes: TOP_SIZES, fabric: "100% cotton jersey, 180 GSM", fit: "Regular fit.", description: "A clean crew-neck tee with a single chest pocket and tape-reinforced shoulders.", guide: "tops" },
  { title: "Classic Cotton Panjabi", code: "CCP", category: "panjabi", gender: "men", kind: "panjabi", price: 3290, colours: ["White", "Navy", "Maroon"], sizes: TOP_SIZES, fabric: "Premium cotton voile", fit: "Regular fit, knee length.", description: "A refined everyday panjabi in soft cotton voile, finished with a hidden placket and side pockets.", guide: "tops" },
  { title: "Festive Jacquard Panjabi", code: "FJP", category: "panjabi", gender: "men", kind: "panjabi", price: 4890, compareAt: 5490, colours: ["Black", "Gold"], sizes: TOP_SIZES, fabric: "Cotton-silk jacquard", fit: "Slim fit, knee length.", description: "Tone-on-tone jacquard with a subtle sheen, made for Eid, weddings and evenings that matter.", guide: "tops" },
  { title: "Slim Chino Trousers", code: "SCT", category: "trousers", gender: "men", kind: "trousers", price: 2290, colours: ["Khaki", "Navy", "Black"], sizes: WAIST, fabric: "98% cotton, 2% elastane twill", fit: "Slim tapered leg.", description: "Stretch cotton twill chinos with a tapered leg: sharp enough for the office, easy enough for the weekend.", guide: "bottoms" },
  { title: "Tailored Pleated Trousers", code: "TPT", category: "trousers", gender: "men", kind: "trousers", price: 2790, colours: ["Charcoal", "Stone"], sizes: WAIST, fabric: "Poly-viscose suiting", fit: "Relaxed, single pleat.", description: "A single forward pleat and a fuller leg give these trousers an easy, modern drape.", guide: "bottoms" },
  { title: "Relaxed Linen Shirt", code: "RLS", category: "shirts", gender: "women", kind: "shirt", price: 2290, colours: ["White", "Sand"], sizes: WOMEN_SIZES, fabric: "100% linen", fit: "Oversized fit.", description: "An oversized linen shirt with dropped shoulders, made to be worn open, tucked or tied.", guide: "tops" },
  { title: "Boxy Cropped Tee", code: "BCT", category: "t-shirts", gender: "women", kind: "tee", price: 850, colours: ["Black", "Bone"], sizes: WOMEN_SIZES, fabric: "100% cotton, 200 GSM", fit: "Boxy, cropped at the waist.", description: "A cropped, boxy tee in substantial cotton, designed to pair with high-waisted trousers.", guide: "tops" },
  { title: "Wide-Leg Trousers", code: "WLT", category: "trousers", gender: "women", kind: "trousers", price: 2590, colours: ["Black", "Oxide"], sizes: WOMEN_SIZES, fabric: "Viscose-linen blend", fit: "High rise, wide leg.", description: "Fluid wide-leg trousers with a high rise and a soft elastic back waistband.", guide: "bottoms" },
  { title: "Block Print Cotton Kurti", code: "BPK", category: "kurti", gender: "women", kind: "kurti", price: 1990, colours: ["White", "Indigo"], sizes: WOMEN_SIZES, fabric: "Hand block-printed cotton", fit: "A-line, below the knee.", description: "Hand block-printed by artisans, cut in an easy A-line with three-quarter sleeves.", guide: "tops" },
  { title: "Fleece Hoodie", code: "FLH", category: "outerwear", gender: "unisex", kind: "hoodie", price: 2890, colours: ["Black", "Iron", "Oxide"], sizes: TOP_SIZES, fabric: "Brushed cotton fleece, 320 GSM", fit: "Relaxed fit.", description: "A heavyweight brushed-fleece hoodie with a double-layer hood, made for Dhaka winters.", guide: "tops" },
  { title: "Utility Overshirt", code: "UOS", category: "outerwear", gender: "men", kind: "jacket", price: 3990, compareAt: 4490, colours: ["Olive", "Black"], sizes: TOP_SIZES, fabric: "Cotton canvas", fit: "Regular fit, layer over a tee.", description: "A sturdy canvas overshirt with two flap pockets. A layer that works from November to February.", guide: "tops" },
];

const CATEGORIES = [
  { name: "Shirts", slug: "shirts", sortOrder: 1 },
  { name: "T-Shirts", slug: "t-shirts", sortOrder: 2 },
  { name: "Panjabi", slug: "panjabi", sortOrder: 3 },
  { name: "Trousers", slug: "trousers", sortOrder: 4 },
  { name: "Kurti", slug: "kurti", sortOrder: 5 },
  { name: "Outerwear", slug: "outerwear", sortOrder: 6 },
];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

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
