/** Pure helpers for the category hierarchy (categories.parentId). No DB access. */

export type CategoryNode<T> = T & { children: CategoryNode<T>[] };

type Flat = { id: string; parentId: string | null };

/**
 * Nests a flat category list. A category whose parent is missing from the list (hidden or
 * deleted) is treated as a root, so it never silently disappears. Input order is kept.
 */
export function buildCategoryTree<T extends Flat>(flat: T[]): CategoryNode<T>[] {
  const nodes = new Map(flat.map((c) => [c.id, { ...c, children: [] as CategoryNode<T>[] }]));
  const roots: CategoryNode<T>[] = [];
  for (const c of flat) {
    const node = nodes.get(c.id)!;
    const parent = c.parentId ? nodes.get(c.parentId) : undefined;
    if (parent && parent !== node) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}

/** Depth-first walk, each category with its depth (0 = root). */
export function flattenCategoryTree<T>(
  roots: CategoryNode<T>[],
  depth = 0,
): (CategoryNode<T> & { depth: number })[] {
  return roots.flatMap((n) => [{ ...n, depth }, ...flattenCategoryTree(n.children, depth + 1)]);
}

/** The chain from the root down to `id` (inclusive); empty if unknown. Cycle-safe. */
export function categoryAncestry<T extends Flat>(flat: T[], id: string | null | undefined): T[] {
  const byId = new Map(flat.map((c) => [c.id, c]));
  const chain: T[] = [];
  let cur = id ? byId.get(id) : undefined;
  while (cur && !chain.includes(cur)) {
    chain.unshift(cur);
    cur = cur.parentId ? byId.get(cur.parentId) : undefined;
  }
  return chain;
}

/** Ids of `id` and everything beneath it. Cycle-safe. */
export function categoryDescendantIds<T extends Flat>(flat: T[], id: string): string[] {
  const ids = [id];
  for (let i = 0; i < ids.length; i++) {
    for (const c of flat) if (c.parentId === ids[i] && !ids.includes(c.id)) ids.push(c.id);
  }
  return ids;
}
