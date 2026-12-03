"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { slugify, variantMatrix } from "@feeror/core";
import { and, db, eq, inArray, ne, schema, sql, type Tx } from "@feeror/db";
import { requireRole } from "@/lib/auth";
import { refreshStorefront } from "@/lib/storefront";

export type FormState = { error?: string; ok?: string };

const list = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((s, i, a) => a.indexOf(s) === i);

const taka = z.coerce.number().min(0).max(1_000_000);

const detailsSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  slug: z.string().trim().max(80).optional(),
  description: z.string().trim().max(5000).optional(),
  categoryId: z.union([z.uuid(), z.literal("")]).optional(),
  sizeGuideId: z.union([z.uuid(), z.literal("")]).optional(),
  gender: z.enum(["men", "women", "unisex", "kids"]),
  status: z.enum(["draft", "active", "archived"]),
  fabric: z.string().trim().max(200).optional(),
  care: z.string().trim().max(500).optional(),
  fitNote: z.string().trim().max(300).optional(),
  seoTitle: z.string().trim().max(70).optional(),
  seoDescription: z.string().trim().max(170).optional(),
});

function readDetails(formData: FormData) {
  const get = (k: string) => (formData.get(k) as string | null) ?? undefined;
  return detailsSchema.safeParse({
    title: get("title"),
    slug: get("slug"),
    description: get("description"),
    categoryId: get("categoryId"),
    sizeGuideId: get("sizeGuideId"),
    gender: get("gender"),
    status: get("status"),
    fabric: get("fabric"),
    care: get("care"),
    fitNote: get("fitNote"),
    seoTitle: get("seoTitle"),
    seoDescription: get("seoDescription"),
  });
}

async function uniqueSlug(tx: Tx, base: string, exceptId?: string) {
  const root = slugify(base) || "product";
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`;
    const clash = await tx.query.products.findFirst({
      where: and(
        eq(schema.products.slug, candidate),
        exceptId ? ne(schema.products.id, exceptId) : undefined,
      ),
      columns: { id: true },
    });
    if (!clash) return candidate;
  }
  throw new Error("Could not create a unique slug");
}

function skuFor(code: string, combo: Record<string, string>) {
  return [code, ...Object.values(combo).map((v) => v.replace(/\s+/g, "").slice(0, 4))]
    .join("-")
    .toUpperCase();
}

/** skuFor, plus a numeric suffix when it clashes (e.g. "Black" and "Blackberry" both give BLAC). */
async function uniqueSku(tx: Tx, base: string, taken: Set<string>) {
  for (let i = 0; i < 100; i++) {
    const candidate = i === 0 ? base : `${base}-${i + 1}`;
    if (taken.has(candidate)) continue;
    const clash = await tx.query.productVariants.findFirst({
      where: eq(schema.productVariants.sku, candidate),
      columns: { id: true },
    });
    if (!clash) {
      taken.add(candidate);
      return candidate;
    }
  }
  throw new Error("Could not create a unique SKU");
}

/** "Colour | url" or just "url". */
function parseImageLine(entry: string) {
  const at = entry.indexOf(" | ");
  return at === -1
    ? { colour: null, url: entry.trim() }
    : { colour: entry.slice(0, at).trim() || null, url: entry.slice(at + 3).trim() };
}

const isImageUrl = (url: string) => url.startsWith("/") || url.startsWith("https://");

function nullable<T extends Record<string, unknown>>(obj: T) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, v === "" ? null : v])) as {
    [K in keyof T]: T[K] | null;
  };
}

export async function createProductAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("manager");
  const details = readDetails(formData);
  if (!details.success) return { error: details.error.issues[0]?.message };
  const sizes = list(formData.get("sizes"));
  const colours = list(formData.get("colours"));
  const price = taka.safeParse(formData.get("price"));
  const compareAt = taka.safeParse(formData.get("compareAt") || 0);
  const stock = z.coerce
    .number()
    .int()
    .min(0)
    .max(100000)
    .safeParse(formData.get("stock") || 0);
  if (!price.success || price.data <= 0) return { error: "Enter a price in taka" };
  if (compareAt.success && compareAt.data > 0 && compareAt.data <= price.data) {
    return { error: "Compare-at price must be higher than the price (or leave it empty)" };
  }
  const imageLines = String(formData.get("images") ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(parseImageLine);
  const badImage = imageLines.find((l) => !isImageUrl(l.url));
  if (badImage) {
    return { error: `Image URLs must start with https:// (got "${badImage.url.slice(0, 40)}")` };
  }

  let id = "";
  try {
    id = await db.transaction(async (tx: Tx) => {
      const { slug, ...rest } = details.data;
      const [product] = await tx
        .insert(schema.products)
        .values({
          ...nullable(rest),
          title: rest.title,
          gender: rest.gender,
          status: rest.status,
          slug: await uniqueSlug(tx, slug || rest.title),
          tags: [],
        })
        .returning({ id: schema.products.id });
      const productId = product!.id;
      const options = [
        { name: "Size", values: sizes },
        { name: "Colour", values: colours },
      ].filter((o) => o.values.length);
      if (options.length) {
        await tx
          .insert(schema.productOptions)
          .values(
            options.map((o, i) => ({ productId, name: o.name, values: o.values, position: i })),
          );
      }
      const code = slugify(rest.title)
        .split("-")
        .map((w) => w[0])
        .join("")
        .slice(0, 4)
        .toUpperCase();
      const suffix = productId.slice(-4).toUpperCase();
      const taken = new Set<string>();
      const variants = [];
      for (const combo of variantMatrix(options)) {
        variants.push({
          productId,
          sku: await uniqueSku(tx, skuFor(`FR-${code}${suffix}`, combo), taken),
          options: combo,
          price: Math.round(price.data * 100),
          compareAtPrice:
            compareAt.success && compareAt.data > 0 ? Math.round(compareAt.data * 100) : null,
          stock: stock.success ? stock.data : 0,
        });
      }
      await tx.insert(schema.productVariants).values(variants);
      if (imageLines.length) {
        await tx.insert(schema.productImages).values(
          imageLines.map((l, i) => ({
            productId,
            url: l.url,
            colour: l.colour,
            position: i,
            alt: rest.title,
          })),
        );
      }
      return productId;
    });
  } catch (e) {
    console.error(e);
    return { error: "Could not create the product. Check the SKU and slug are unique." };
  }
  await refreshStorefront();
  redirect(`/products/${id}?created=1`);
}

export async function updateDetailsAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("manager");
  const id = z.uuid().parse(formData.get("id"));
  const details = readDetails(formData);
  if (!details.success) return { error: details.error.issues[0]?.message };
  const sizes = list(formData.get("sizes"));
  const colours = list(formData.get("colours"));

  const before = await db.query.products.findFirst({
    where: eq(schema.products.id, id),
    with: { variants: true },
  });
  if (!before) return { error: "Product not found" };

  let newSlug = before.slug;
  try {
    await db.transaction(async (tx: Tx) => {
      const { slug, ...rest } = details.data;
      newSlug = await uniqueSlug(tx, slug || rest.title, id);
      await tx
        .update(schema.products)
        .set({
          ...nullable(rest),
          title: rest.title,
          gender: rest.gender,
          status: rest.status,
          slug: newSlug,
        })
        .where(eq(schema.products.id, id));

      const options = [
        { name: "Size", values: sizes },
        { name: "Colour", values: colours },
      ].filter((o) => o.values.length);
      await tx.delete(schema.productOptions).where(eq(schema.productOptions.productId, id));
      if (options.length) {
        await tx
          .insert(schema.productOptions)
          .values(
            options.map((o, i) => ({ productId: id, name: o.name, values: o.values, position: i })),
          );
      }

      // Add variants for new combinations; deactivate ones no longer offered.
      const key = (o: Record<string, string>) => JSON.stringify(Object.entries(o).sort());
      const wanted = variantMatrix(options);
      const wantedKeys = new Set(wanted.map(key));
      const template = before.variants[0];
      const missing = wanted.filter((c) => !before.variants.some((v) => key(v.options) === key(c)));
      if (missing.length) {
        const base =
          template?.sku.split("-").slice(0, 2).join("-") ?? `FR-${id.slice(-6).toUpperCase()}`;
        const taken = new Set<string>();
        const added = [];
        for (const combo of missing) {
          added.push({
            productId: id,
            sku: await uniqueSku(tx, skuFor(base, combo), taken),
            options: combo,
            price: template?.price ?? 0,
            compareAtPrice: template?.compareAtPrice ?? null,
            stock: 0,
          });
        }
        await tx.insert(schema.productVariants).values(added);
      }
      for (const v of before.variants) {
        const active = wantedKeys.has(key(v.options));
        if (active !== v.isActive) {
          await tx
            .update(schema.productVariants)
            .set({ isActive: active })
            .where(eq(schema.productVariants.id, v.id));
        }
      }
    });
  } catch (e) {
    console.error(e);
    return { error: "Could not save the product. Please try again." };
  }

  revalidatePath(`/products/${id}`);
  await refreshStorefront(["catalog", `product:${before.slug}`, `product:${newSlug}`]);
  return { ok: "Saved" };
}

const variantRow = z.object({
  id: z.uuid(),
  sku: z.string().trim().min(1, "SKU is required").max(60),
  price: taka.min(1, "Price must be at least 1 taka"),
  compareAt: taka,
  stock: z.coerce.number().int().min(0).max(100000),
  // Stock as it was when the form was loaded, so a sale in the meantime isn't overwritten.
  stockOrig: z.coerce.number().int().min(0),
  active: z.boolean(),
});

class StockError extends Error {}

export async function updateVariantsAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireRole("manager");
  const productId = z.uuid().parse(formData.get("productId"));
  const ids = formData.getAll("variantId").map(String);
  const rows = ids.map((id) =>
    variantRow.safeParse({
      id,
      sku: formData.get(`sku_${id}`),
      price: formData.get(`price_${id}`),
      compareAt: formData.get(`compareAt_${id}`) || 0,
      stock: formData.get(`stock_${id}`),
      stockOrig: formData.get(`stockOrig_${id}`) ?? formData.get(`stock_${id}`),
      active: formData.get(`active_${id}`) === "on",
    }),
  );
  const bad = rows.find((r) => !r.success);
  if (bad && !bad.success)
    return { error: `Check variant values: ${bad.error.issues[0]?.message}` };
  const badCompare = rows.find(
    (r) => r.success && r.data.compareAt > 0 && r.data.compareAt <= r.data.price,
  );
  if (badCompare?.success) {
    return { error: `Compare-at price for ${badCompare.data.sku} must be higher than its price` };
  }

  const current = await db.query.productVariants.findMany({
    where: and(
      eq(schema.productVariants.productId, productId),
      inArray(schema.productVariants.id, ids),
    ),
  });
  try {
    await db.transaction(async (tx: Tx) => {
      for (const r of rows) {
        if (!r.success) continue;
        const v = r.data;
        const prev = current.find((c) => c.id === v.id);
        if (!prev) continue;
        // Apply the stock edit as a change relative to what the form showed, so orders
        // placed while the page was open are not undone.
        const delta = v.stock - v.stockOrig;
        const updated = await tx
          .update(schema.productVariants)
          .set({
            sku: v.sku,
            price: Math.round(v.price * 100),
            compareAtPrice: v.compareAt > 0 ? Math.round(v.compareAt * 100) : null,
            ...(delta !== 0 && { stock: sql`${schema.productVariants.stock} + ${delta}` }),
            isActive: v.active,
          })
          .where(
            and(
              eq(schema.productVariants.id, v.id),
              delta < 0 ? sql`${schema.productVariants.stock} + ${delta} >= 0` : undefined,
            ),
          )
          .returning({ id: schema.productVariants.id });
        if (updated.length === 0) throw new StockError(v.sku);
        if (delta !== 0) {
          await tx.insert(schema.inventoryMovements).values({
            variantId: v.id,
            delta,
            reason: "adjustment",
            actorId: user.id,
          });
        }
      }
    });
  } catch (e) {
    if (e instanceof StockError) {
      return {
        error: `Stock for ${e.message} changed since you opened this page. Reload and try again.`,
      };
    }
    console.error(e);
    return { error: "Could not save. Each SKU must be unique." };
  }
  revalidatePath(`/products/${productId}`);
  await refreshStorefront();
  return { ok: "Variants saved" };
}

export async function updateImagesAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole("manager");
  const productId = z.uuid().parse(formData.get("productId"));
  const lines = String(formData.get("images") ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(parseImageLine);
  const invalid = lines.find((l) => !isImageUrl(l.url));
  if (invalid) {
    return { error: `Image URLs must start with https:// (got "${invalid.url.slice(0, 40)}")` };
  }
  const product = await db.query.products.findFirst({
    where: eq(schema.products.id, productId),
    columns: { title: true },
  });
  if (!product) return { error: "Product not found" };

  await db.transaction(async (tx: Tx) => {
    await tx.delete(schema.productImages).where(eq(schema.productImages.productId, productId));
    if (lines.length) {
      await tx.insert(schema.productImages).values(
        // Optional "Colour | url" syntax ties an image to a colour.
        lines.map((l, i) => ({
          productId,
          url: l.url,
          colour: l.colour,
          position: i,
          alt: product.title,
        })),
      );
    }
  });
  revalidatePath(`/products/${productId}`);
  await refreshStorefront();
  return { ok: "Images saved" };
}

export async function deleteProductAction(formData: FormData) {
  await requireRole("admin");
  const id = z.uuid().parse(formData.get("id"));
  const ordered = await db.query.orderItems.findFirst({
    where: inArray(
      schema.orderItems.variantId,
      db
        .select({ id: schema.productVariants.id })
        .from(schema.productVariants)
        .where(eq(schema.productVariants.productId, id)),
    ),
    columns: { id: true },
  });
  try {
    if (ordered) {
      // Keep history intact: archive instead of deleting products that have been sold.
      await db
        .update(schema.products)
        .set({ status: "archived" })
        .where(eq(schema.products.id, id));
    } else {
      await db.delete(schema.products).where(eq(schema.products.id, id));
    }
  } catch (e) {
    // Something still references it: archive rather than crash.
    console.error(e);
    await db.update(schema.products).set({ status: "archived" }).where(eq(schema.products.id, id));
  }
  await refreshStorefront();
  redirect("/products");
}
