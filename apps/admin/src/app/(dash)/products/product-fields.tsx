import { ChevronDown } from "lucide-react";
import { Field, inputCls } from "@/components/ui";

export type Option = { id: string; name: string };

export type ProductDefaults = {
  title?: string;
  slug?: string;
  description?: string | null;
  categoryId?: string | null;
  sizeGuideId?: string | null;
  gender?: string;
  status?: string;
  fabric?: string | null;
  care?: string | null;
  fitNote?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  sizes?: string[];
  colours?: string[];
};

/** Shared product detail inputs for the create and edit forms. */
export function ProductFields({
  d = {},
  categories,
  sizeGuides,
}: {
  d?: ProductDefaults;
  categories: Option[];
  sizeGuides: Option[];
}) {
  return (
    <div className="grid gap-x-5 gap-y-5 md:grid-cols-2">
      <Field label="Title" className="md:col-span-2">
        <input name="title" required defaultValue={d.title} className={inputCls} />
      </Field>
      <Field label="Description" className="md:col-span-2">
        <textarea name="description" rows={4} defaultValue={d.description ?? ""} className={`${inputCls} resize-y leading-relaxed`} />
      </Field>
      <Field label="Category">
        <select name="categoryId" defaultValue={d.categoryId ?? ""} className={inputCls}>
          <option value="">None</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Department">
        <select name="gender" defaultValue={d.gender ?? "unisex"} className={inputCls}>
          <option value="men">Men</option>
          <option value="women">Women</option>
          <option value="unisex">Unisex</option>
          <option value="kids">Kids</option>
        </select>
      </Field>
      <Field label="Sizes" hint="Comma separated, e.g. S, M, L, XL">
        <input name="sizes" defaultValue={d.sizes?.join(", ")} className={inputCls} />
      </Field>
      <Field label="Colours" hint="Comma separated, e.g. Black, Bone">
        <input name="colours" defaultValue={d.colours?.join(", ")} className={inputCls} />
      </Field>
      <Field label="Status">
        <select name="status" defaultValue={d.status ?? "draft"} className={inputCls}>
          <option value="draft">Draft (hidden)</option>
          <option value="active">Active (on sale)</option>
          <option value="archived">Archived</option>
        </select>
      </Field>
      <Field label="Size guide">
        <select name="sizeGuideId" defaultValue={d.sizeGuideId ?? ""} className={inputCls}>
          <option value="">None</option>
          {sizeGuides.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Fabric">
        <input name="fabric" defaultValue={d.fabric ?? ""} className={inputCls} />
      </Field>
      <Field label="Fit note">
        <input name="fitNote" defaultValue={d.fitNote ?? ""} placeholder="Model is 5'10&quot; and wears M" className={inputCls} />
      </Field>
      <Field label="Care" className="md:col-span-2">
        <input name="care" defaultValue={d.care ?? ""} className={inputCls} />
      </Field>
      <details className="group rounded-xl border border-line md:col-span-2">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors hover:bg-canvas [&::-webkit-details-marker]:hidden">
          <span>
            Search engine listing
            <span className="block text-xs font-normal text-stone">URL slug, SEO title and description</span>
          </span>
          <ChevronDown size={18} strokeWidth={1.75} aria-hidden className="text-stone transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="grid gap-5 border-t border-line p-4 md:grid-cols-2">
          <Field label="URL slug" hint="Leave blank to generate from the title">
            <input name="slug" defaultValue={d.slug} className={inputCls} />
          </Field>
          <Field label="SEO title">
            <input name="seoTitle" maxLength={70} defaultValue={d.seoTitle ?? ""} className={inputCls} />
          </Field>
          <Field label="SEO description" className="md:col-span-2">
            <input name="seoDescription" maxLength={170} defaultValue={d.seoDescription ?? ""} className={inputCls} />
          </Field>
        </div>
      </details>
    </div>
  );
}
