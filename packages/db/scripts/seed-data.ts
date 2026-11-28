/** Demo catalogue content shared by seed.ts and render-images.ts. Pure data, no DB access. */

export type Kind = "tee" | "shirt" | "panjabi" | "trousers" | "kurti" | "hoodie" | "jacket";

export const COLOURS: Record<string, string> = {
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

export const TOP_SIZES = ["S", "M", "L", "XL", "XXL"];
export const WOMEN_SIZES = ["XS", "S", "M", "L", "XL"];
export const WAIST = ["30", "32", "34", "36"];
export const KIDS_SIZES = ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"];

export type Seed = {
  title: string;
  code: string;
  category: string;
  gender: "men" | "women" | "unisex" | "kids";
  kind: Kind;
  price: number; // taka
  compareAt?: number;
  colours: string[];
  sizes: string[];
  fabric: string;
  fit: string;
  description: string;
  guide: "tops" | "bottoms" | "kids";
};

export const PRODUCTS: Seed[] = [
  {
    title: "Oxford Cotton Shirt",
    code: "OXF",
    category: "shirts",
    gender: "men",
    kind: "shirt",
    price: 2190,
    compareAt: 2490,
    colours: ["White", "Sky", "Navy"],
    sizes: TOP_SIZES,
    fabric: "100% cotton Oxford, 140 GSM",
    fit: "Regular fit. Model is 5'10\" and wears M.",
    description:
      "A wardrobe anchor in breathable Oxford cotton, with a button-down collar and a softly structured body that only gets better with wear.",
    guide: "tops",
  },
  {
    title: "Linen Camp-Collar Shirt",
    code: "LCC",
    category: "shirts",
    gender: "men",
    kind: "shirt",
    price: 2490,
    colours: ["Bone", "Olive"],
    sizes: TOP_SIZES,
    fabric: "100% linen",
    fit: "Relaxed fit with a straight hem.",
    description:
      "Cut from airy linen for humid afternoons, with an open camp collar and a relaxed drape.",
    guide: "tops",
  },
  {
    title: "Heavyweight Essential Tee",
    code: "HET",
    category: "t-shirts",
    gender: "unisex",
    kind: "tee",
    price: 990,
    colours: ["Black", "Bone", "Oxide"],
    sizes: TOP_SIZES,
    fabric: "100% combed cotton, 220 GSM",
    fit: "Boxy fit. Size down for a closer fit.",
    description:
      "Dense, smooth combed cotton that holds its shape wash after wash. The tee everything else is built around.",
    guide: "tops",
  },
  {
    title: "Pocket Tee",
    code: "PKT",
    category: "t-shirts",
    gender: "men",
    kind: "tee",
    price: 890,
    colours: ["Iron", "White"],
    sizes: TOP_SIZES,
    fabric: "100% cotton jersey, 180 GSM",
    fit: "Regular fit.",
    description: "A clean crew-neck tee with a single chest pocket and tape-reinforced shoulders.",
    guide: "tops",
  },
  {
    title: "Classic Cotton Panjabi",
    code: "CCP",
    category: "panjabi",
    gender: "men",
    kind: "panjabi",
    price: 3290,
    colours: ["White", "Navy", "Maroon"],
    sizes: TOP_SIZES,
    fabric: "Premium cotton voile",
    fit: "Regular fit, knee length.",
    description:
      "A refined everyday panjabi in soft cotton voile, finished with a hidden placket and side pockets.",
    guide: "tops",
  },
  {
    title: "Festive Jacquard Panjabi",
    code: "FJP",
    category: "panjabi",
    gender: "men",
    kind: "panjabi",
    price: 4890,
    compareAt: 5490,
    colours: ["Black", "Gold"],
    sizes: TOP_SIZES,
    fabric: "Cotton-silk jacquard",
    fit: "Slim fit, knee length.",
    description:
      "Tone-on-tone jacquard with a subtle sheen, made for Eid, weddings and evenings that matter.",
    guide: "tops",
  },
  {
    title: "Slim Chino Trousers",
    code: "SCT",
    category: "trousers",
    gender: "men",
    kind: "trousers",
    price: 2290,
    colours: ["Khaki", "Navy", "Black"],
    sizes: WAIST,
    fabric: "98% cotton, 2% elastane twill",
    fit: "Slim tapered leg.",
    description:
      "Stretch cotton twill chinos with a tapered leg: sharp enough for the office, easy enough for the weekend.",
    guide: "bottoms",
  },
  {
    title: "Tailored Pleated Trousers",
    code: "TPT",
    category: "trousers",
    gender: "men",
    kind: "trousers",
    price: 2790,
    colours: ["Charcoal", "Stone"],
    sizes: WAIST,
    fabric: "Poly-viscose suiting",
    fit: "Relaxed, single pleat.",
    description:
      "A single forward pleat and a fuller leg give these trousers an easy, modern drape.",
    guide: "bottoms",
  },
  {
    title: "Relaxed Linen Shirt",
    code: "RLS",
    category: "shirts",
    gender: "women",
    kind: "shirt",
    price: 2290,
    colours: ["White", "Sand"],
    sizes: WOMEN_SIZES,
    fabric: "100% linen",
    fit: "Oversized fit.",
    description:
      "An oversized linen shirt with dropped shoulders, made to be worn open, tucked or tied.",
    guide: "tops",
  },
  {
    title: "Boxy Cropped Tee",
    code: "BCT",
    category: "t-shirts",
    gender: "women",
    kind: "tee",
    price: 850,
    colours: ["Black", "Bone"],
    sizes: WOMEN_SIZES,
    fabric: "100% cotton, 200 GSM",
    fit: "Boxy, cropped at the waist.",
    description:
      "A cropped, boxy tee in substantial cotton, designed to pair with high-waisted trousers.",
    guide: "tops",
  },
  {
    title: "Wide-Leg Trousers",
    code: "WLT",
    category: "trousers",
    gender: "women",
    kind: "trousers",
    price: 2590,
    colours: ["Black", "Oxide"],
    sizes: WOMEN_SIZES,
    fabric: "Viscose-linen blend",
    fit: "High rise, wide leg.",
    description: "Fluid wide-leg trousers with a high rise and a soft elastic back waistband.",
    guide: "bottoms",
  },
  {
    title: "Block Print Cotton Kurti",
    code: "BPK",
    category: "kurti",
    gender: "women",
    kind: "kurti",
    price: 1990,
    colours: ["White", "Indigo"],
    sizes: WOMEN_SIZES,
    fabric: "Hand block-printed cotton",
    fit: "A-line, below the knee.",
    description:
      "Hand block-printed by artisans, cut in an easy A-line with three-quarter sleeves.",
    guide: "tops",
  },
  {
    title: "Fleece Hoodie",
    code: "FLH",
    category: "outerwear",
    gender: "unisex",
    kind: "hoodie",
    price: 2890,
    colours: ["Black", "Iron", "Oxide"],
    sizes: TOP_SIZES,
    fabric: "Brushed cotton fleece, 320 GSM",
    fit: "Relaxed fit.",
    description:
      "A heavyweight brushed-fleece hoodie with a double-layer hood, made for Dhaka winters.",
    guide: "tops",
  },
  {
    title: "Utility Overshirt",
    code: "UOS",
    category: "outerwear",
    gender: "men",
    kind: "jacket",
    price: 3990,
    compareAt: 4490,
    colours: ["Olive", "Black"],
    sizes: TOP_SIZES,
    fabric: "Cotton canvas",
    fit: "Regular fit, layer over a tee.",
    description:
      "A sturdy canvas overshirt with two flap pockets. A layer that works from November to February.",
    guide: "tops",
  },
];

export const KIDS_PRODUCTS: Seed[] = [
  {
    title: "Kids Cotton Tee",
    code: "KCT",
    category: "kids",
    gender: "kids",
    kind: "tee",
    price: 590,
    colours: ["White", "Sky"],
    sizes: KIDS_SIZES,
    fabric: "100% combed cotton, 180 GSM",
    fit: "Regular fit with room to grow.",
    description:
      "A soft, sturdy everyday tee with a tagless neck and taped shoulders that survive the playground.",
    guide: "kids",
  },
  {
    title: "Kids Panjabi",
    code: "KPJ",
    category: "kids",
    gender: "kids",
    kind: "panjabi",
    price: 1490,
    compareAt: 1690,
    colours: ["White", "Navy"],
    sizes: KIDS_SIZES,
    fabric: "Breathable cotton voile",
    fit: "Regular fit, knee length.",
    description:
      "A little panjabi for Eid and family days, in breathable cotton with easy snap buttons.",
    guide: "kids",
  },
  {
    title: "Kids Fleece Hoodie",
    code: "KFH",
    category: "kids",
    gender: "kids",
    kind: "hoodie",
    price: 1590,
    colours: ["Black", "Olive"],
    sizes: KIDS_SIZES,
    fabric: "Brushed cotton fleece, 280 GSM",
    fit: "Relaxed fit.",
    description:
      "A cosy brushed-fleece hoodie with a kangaroo pocket, made for winter mornings and school runs.",
    guide: "kids",
  },
  {
    title: "Girls Cotton Frock",
    code: "GCF",
    category: "kids",
    gender: "kids",
    kind: "kurti",
    price: 1390,
    colours: ["Oxide", "Sky"],
    sizes: KIDS_SIZES,
    fabric: "Soft cotton poplin, lined",
    fit: "Flared, knee length.",
    description:
      "A twirl-ready cotton frock with a gathered skirt and a soft lining, for birthdays and every day.",
    guide: "kids",
  },
  {
    title: "Kids Joggers",
    code: "KJG",
    category: "kids",
    gender: "kids",
    kind: "trousers",
    price: 890,
    colours: ["Khaki", "Navy"],
    sizes: KIDS_SIZES,
    fabric: "Cotton French terry",
    fit: "Relaxed with cuffed ankles.",
    description: "Easy pull-on joggers with an elastic waist and cuffed ankles, made to keep up.",
    guide: "kids",
  },
];

export const KIDS_SIZE_GUIDE = {
  name: "Kids (inches)",
  table: {
    unit: "inch" as const,
    columns: ["Size", "Height", "Chest", "Length"],
    rows: [
      ["2-3Y", "36–39", "21", "15"],
      ["4-5Y", "40–44", "23", "17"],
      ["6-7Y", "45–49", "25", "19"],
      ["8-9Y", "50–54", "27", "21"],
      ["10-11Y", "55–58", "29", "23"],
    ],
  },
  notes: "Go by height first. If between sizes, size up.",
};

export const CATEGORIES = [
  { name: "Shirts", slug: "shirts", sortOrder: 1 },
  { name: "T-Shirts", slug: "t-shirts", sortOrder: 2 },
  { name: "Panjabi", slug: "panjabi", sortOrder: 3 },
  { name: "Trousers", slug: "trousers", sortOrder: 4 },
  { name: "Kurti", slug: "kurti", sortOrder: 5 },
  { name: "Outerwear", slug: "outerwear", sortOrder: 6 },
  { name: "Kids", slug: "kids", sortOrder: 7 },
];

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
