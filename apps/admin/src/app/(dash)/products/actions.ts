"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { slugify, variantMatrix } from "@feeror/core";
import { and, db, eq, inArray, ne, schema, type Tx } from "@feeror/db";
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

function nullable<T extends Record<string, unknown>>(obj: T) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, v === "" ? null : v])) as {
    [K in keyof T]: T[K] | null;
  };
}

export async function createProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole("manager");
  const details = readDetails(formData);
  if (!details.success) return { error: details.error.issues[0]?.message };
  const sizes = list(formData.get("sizes"));
  const colours = list(formData.get("colours"));
  const price = taka.safeParse(formData.get("price"));
  const compareAt = taka.safeParse(formData.get("compareAt") || 0);
  const stock = z.coerce.number().int().min(0).max(100000).safeParse(formData.get("stock") || 0);
  if (!price.success || price.data <= 0) return { error: "Enter a price in taka" };
  const images = String(formData.get("images") ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.startsWith("/") || s.startsWith("https://"));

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
          .values(options.map((o, i) => ({ productId, name: o.name, values: o.values, position: i })));
      }
      const code = slugify(rest.title)
        .split("-")
        .map((w) => w[0])
        .join("")
        .slice(0, 4)
        .toUpperCase();
      const suffix = productId.slice(-4).toUpperCase();
      await tx.insert(schema.productVariants).values(
        variantMatrix(options).map((combo) => ({
          productId,
          sku: skuFor(`FR-${code}${suffix}`, combo) || `FR-${code}${suffix}`,
          options: combo,
          price: Math.round(price.data * 100),
          compareAtPrice: compareAt.success && compareAt.data > 0 ? Math.round(compareAt.data * 100) : null,
          stock: stock.success ? stock.data : 0,
        })),
      );
      if (images.length) {
        await tx
          .insert(schema.productImages)
          .values(images.map((url, i) => ({ productId, url, position: i, alt: rest.title })));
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

export async function updateDetailsAction(_prev: FormState, formData: FormData): Promise<FormState> {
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

  await db.transaction(async (tx: Tx) => {
    const { slug, ...rest } = details.data;
    await tx
      .update(schema.products)
      .set({
        ...nullable(rest),
        title: rest.title,
        gender: rest.gender,
        status: rest.status,
        slug: await uniqueSlug(tx, slug || rest.title, id),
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
        .values(options.map((o, i) => ({ productId: id, name: o.name, values: o.values, position: i })));
    }

    // Add variants for new combinations; deactivate ones no longer offered.
    const key = (o: Record<string, string>) => JSON.stringify(Object.entries(o).sort());
    const wanted = variantMatrix(options);
    const wantedKeys = new Set(wanted.map(key));
    const template = before.variants[0];
    const missing = wanted.filter((c) => !before.variants.some((v) => key(v.options) === key(c)));
    if (missing.length) {
      const base = template?.sku.split("-").slice(0, 2).join("-") ?? `FR-${id.slice(-6).toUpperCase()}`;
      await tx.insert(schema.productVariants).values(
        missing.map((combo) => ({
          productId: id,
          sku: skuFor(base, combo),
          options: combo,
          price: template?.price ?? 0,
          compareAtPrice: template?.compareAtPrice ?? null,
          stock: 0,
        })),
      );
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

  revalidatePath(`/products/${id}`);
  await refreshStorefront(["catalog", `product:${before.slug}`]);
  return { ok: "Saved" };
}

const variantRow = z.object({
  id: z.uuid(),
  sku: z.string().trim().min(1).max(60),
  price: taka,
  compareAt: taka,
  stock: z.coerce.number().int().min(0).max(100000),
  active: z.boolean(),
});

export async function updateVariantsAction(_prev: FormState, formData: FormData): Promise<FormState> {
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
      active: formData.get(`active_${id}`) === "on",
    }),
  );
  const bad = rows.find((r) => !r.success);
  if (bad && !bad.success) return { error: `Check variant values: ${bad.error.issues[0]?.message}` };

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
        await tx
          .update(schema.productVariants)
          .set({
            sku: v.sku,
            price: Math.round(v.price * 100),
            compareAtPrice: v.compareAt > 0 ? Math.round(v.compareAt * 100) : null,
            stock: v.stock,
            isActive: v.active,
          })
          .where(eq(schema.productVariants.id, v.id));
        if (prev.stock !== v.stock) {
          await tx.insert(schema.inventoryMovements).values({
            variantId: v.id,
            delta: v.stock - prev.stock,
            reason: "adjustment",
            actorId: user.id,
          });
        }
      }
    });
  } catch (e) {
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
    .filter(Boolean);
  const invalid = lines.find((s) => !(s.startsWith("/") || s.startsWith("https://")));
  if (invalid) return { error: `Image URLs must start with https:// (got "${invalid.slice(0, 40)}")` };
  const product = await db.query.products.findFirst({
    where: eq(schema.products.id, productId),
    columns: { title: true },
  });
  if (!product) return { error: "Product not found" };

  await db.transaction(async (tx: Tx) => {
    await tx.delete(schema.productImages).where(eq(schema.productImages.productId, productId));
    if (lines.length) {
      await tx.insert(schema.productImages).values(
        lines.map((entry, i) => {
          // Optional "Colour | url" syntax ties an image to a colour.
          const [maybeColour, maybeUrl] = entry.includes(" | ") ? entry.split(" | ") : [null, entry];
          return {
            productId,
            url: (maybeUrl ?? entry).trim(),
            colour: maybeColour?.trim() || null,
            position: i,
            alt: product.title,
          };
        }),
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
  if (ordered) {
    // Keep history intact: archive instead of deleting products that have been sold.
    await db.update(schema.products).set({ status: "archived" }).where(eq(schema.products.id, id));
  } else {
    await db.delete(schema.products).where(eq(schema.products.id, id));
  }
  await refreshStorefront();
  redirect("/products");
}
