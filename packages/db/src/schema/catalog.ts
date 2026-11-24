import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { id, timestamps } from "./_shared.ts";

/** Money columns are integer poisha (৳1 = 100). Never store money as floats. */

export const productStatus = pgEnum("product_status", ["draft", "active", "archived"]);
export const gender = pgEnum("gender", ["men", "women", "unisex", "kids"]);

export const categories = pgTable(
  "categories",
  {
    id: id(),
    parentId: uuid().references((): AnyPgColumn => categories.id, { onDelete: "set null" }),
    name: text().notNull(),
    slug: text().notNull(),
    description: text(),
    imageUrl: text(),
    sortOrder: integer().notNull().default(0),
    isVisible: boolean().notNull().default(true),
    ...timestamps,
  },
  (t) => [uniqueIndex("categories_slug_idx").on(t.slug)],
);

export type SizeGuideTable = { unit: "inch" | "cm"; columns: string[]; rows: string[][] };

export const sizeGuides = pgTable("size_guides", {
  id: id(),
  name: text().notNull(),
  table: jsonb().$type<SizeGuideTable>().notNull(),
  notes: text(),
  ...timestamps,
});

export const products = pgTable(
  "products",
  {
    id: id(),
    title: text().notNull(),
    slug: text().notNull(),
    description: text(),
    categoryId: uuid().references(() => categories.id, { onDelete: "set null" }),
    sizeGuideId: uuid().references(() => sizeGuides.id, { onDelete: "set null" }),
    gender: gender().notNull().default("unisex"),
    status: productStatus().notNull().default("draft"),
    fabric: text(),
    care: text(),
    fitNote: text(),
    tags: text().array().notNull().default([]),
    seoTitle: text(),
    seoDescription: text(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("products_slug_idx").on(t.slug),
    index("products_category_idx").on(t.categoryId),
    index("products_status_idx").on(t.status),
  ],
);

/** Option axes per product, e.g. Size [S, M, L], Colour [Black, Bone]. */
export const productOptions = pgTable("product_options", {
  id: id(),
  productId: uuid()
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  name: text().notNull(),
  values: text().array().notNull(),
  position: integer().notNull().default(0),
});

export const productVariants = pgTable(
  "product_variants",
  {
    id: id(),
    productId: uuid()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: text().notNull(),
    barcode: text(),
    /** e.g. { Size: "M", Colour: "Black" } */
    options: jsonb().$type<Record<string, string>>().notNull(),
    price: integer().notNull(),
    compareAtPrice: integer(),
    costPrice: integer(),
    stock: integer().notNull().default(0),
    lowStockThreshold: integer().notNull().default(3),
    weightGrams: integer(),
    isActive: boolean().notNull().default(true),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("variants_sku_idx").on(t.sku),
    index("variants_product_idx").on(t.productId),
  ],
);

export const productImages = pgTable("product_images", {
  id: id(),
  productId: uuid()
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  /** Optional: image shown for a specific colour value */
  colour: text(),
  url: text().notNull(),
  alt: text(),
  position: integer().notNull().default(0),
});

export const collections = pgTable(
  "collections",
  {
    id: id(),
    title: text().notNull(),
    slug: text().notNull(),
    description: text(),
    imageUrl: text(),
    isVisible: boolean().notNull().default(true),
    ...timestamps,
  },
  (t) => [uniqueIndex("collections_slug_idx").on(t.slug)],
);

export const collectionProducts = pgTable(
  "collection_products",
  {
    collectionId: uuid()
      .notNull()
      .references(() => collections.id, { onDelete: "cascade" }),
    productId: uuid()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    position: integer().notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.collectionId, t.productId] })],
);
