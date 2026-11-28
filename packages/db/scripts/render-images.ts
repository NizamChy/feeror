/**
 * Re-renders the placeholder product illustrations in place (same file names the seed wrote),
 * without touching the database. Usage: node packages/db/scripts/render-images.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { illustration } from "./illustrations.ts";
import { COLOURS, KIDS_PRODUCTS, PRODUCTS, slugify } from "./seed-data.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const outDirs = ["apps/web/public/seed", "apps/admin/public/seed"].map((d) => resolve(root, d));
for (const d of outDirs) mkdirSync(d, { recursive: true });

let count = 0;
for (const p of [...PRODUCTS, ...KIDS_PRODUCTS]) {
  const slug = slugify(p.title) + (p.gender === "women" ? "-women" : "");
  for (const colour of p.colours) {
    for (const alt of [false, true]) {
      const file = `${slug}-${slugify(colour)}${alt ? "-alt" : ""}.svg`;
      const svg = illustration(p.kind, COLOURS[colour] ?? "#888", alt);
      for (const d of outDirs) writeFileSync(resolve(d, file), svg);
      count++;
    }
  }
}
console.log(`Rendered ${count} illustrations into ${outDirs.length} folders.`);
