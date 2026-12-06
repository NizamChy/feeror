/** Shapes passed from the server header to the client menus (plain, serialisable). */
export type MenuNode = { name: string; slug: string; children: MenuNode[] };

export type MenuItem = {
  label: string;
  href: string;
  /** Category slugs under this item, to mark it active on any of their pages. */
  slugs: string[];
  /** Columns of the mega panel: each child is a heading, its children the links below it. */
  groups: MenuNode[];
  image: string | null;
  featured: { slug: string; title: string; image: string }[];
};
