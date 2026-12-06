import "server-only";
import { buildCategoryTree, categoryAncestry, flattenCategoryTree } from "@feeror/core";
import { asc, db, schema } from "@feeror/db";

/** Categories in menu order, each labelled with its full path, e.g. "Men › Shirts". */
export async function categoryOptions() {
  const flat = await db.query.categories.findMany({
    columns: { id: true, parentId: true, name: true },
    orderBy: [asc(schema.categories.sortOrder), asc(schema.categories.name)],
  });
  return flattenCategoryTree(buildCategoryTree(flat)).map((c) => ({
    id: c.id,
    name: categoryAncestry(flat, c.id)
      .map((a) => a.name)
      .join(" › "),
  }));
}
