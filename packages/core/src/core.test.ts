import { describe, expect, it } from "vitest";
import { BD_LOCATIONS, isValidLocation } from "./bd-locations.ts";
import { addToCart, CartError, cartCount, parseCart, setLineQty } from "./cart.ts";
import { canTransition, restocksOn } from "./order-status.ts";
import { normalizeBdPhone } from "./phone.ts";
import { computeTotals, shippingFee, variantLabel, variantMatrix } from "./pricing.ts";
import { slugify } from "./slug.ts";
import {
  buildCategoryTree,
  categoryAncestry,
  categoryDescendantIds,
  flattenCategoryTree,
} from "./category-tree.ts";

const A = "0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b";
const B = "0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5c";

describe("pricing", () => {
  it("charges ৳70 inside Dhaka and ৳130 outside", () => {
    expect(shippingFee(100000, "Dhaka")).toBe(7000);
    expect(shippingFee(100000, "Sylhet")).toBe(13000);
  });

  it("makes delivery free inside Dhaka from ৳2,500", () => {
    expect(shippingFee(250000, "Dhaka")).toBe(0);
    expect(shippingFee(249999, "Dhaka")).toBe(7000);
    expect(shippingFee(500000, "Khulna")).toBe(13000);
  });

  it("computes totals in integer poisha", () => {
    const t = computeTotals(
      [
        { unitPrice: 129900, quantity: 2 },
        { unitPrice: 89000, quantity: 1 },
      ],
      "Gazipur",
    );
    expect(t).toEqual({ subtotal: 348800, discount: 0, shippingFee: 13000, total: 361800 });
  });

  it("caps discount at subtotal and rejects bad input", () => {
    expect(computeTotals([{ unitPrice: 1000, quantity: 1 }], "Dhaka", 5000).discount).toBe(1000);
    expect(() => computeTotals([{ unitPrice: 10.5, quantity: 1 }], "Dhaka")).toThrow();
    expect(() => computeTotals([{ unitPrice: 100, quantity: 0 }], "Dhaka")).toThrow();
  });

  it("builds variant matrix and labels", () => {
    const m = variantMatrix([
      { name: "Size", values: ["S", "M"] },
      { name: "Colour", values: ["Black", "Bone"] },
    ]);
    expect(m).toHaveLength(4);
    expect(variantLabel(m[0]!)).toBe("S / Black");
    expect(variantMatrix([])).toEqual([{}]);
  });
});

describe("cart", () => {
  it("parses safely and merges duplicate lines", () => {
    expect(parseCart("not json")).toEqual([]);
    expect(parseCart(JSON.stringify([{ v: "x", q: 1 }]))).toEqual([]);
    expect(
      parseCart(
        JSON.stringify([
          { v: A, q: 2 },
          { v: A, q: 3 },
        ]),
      ),
    ).toEqual([{ v: A, q: 5 }]);
  });

  it("keeps good lines when one line is bad", () => {
    expect(
      parseCart(
        JSON.stringify([
          { v: A, q: 2 },
          { v: B, q: null },
          { v: "x", q: 1 },
        ]),
      ),
    ).toEqual([{ v: A, q: 2 }]);
  });

  it("adds, updates, removes and counts", () => {
    let c = addToCart([], A, 1);
    c = addToCart(c, B, 2);
    c = addToCart(c, A, 9);
    expect(c).toEqual([
      { v: A, q: 10 },
      { v: B, q: 2 },
    ]);
    c = setLineQty(c, B, 50);
    expect(c).toEqual([
      { v: A, q: 10 },
      { v: B, q: 10 },
    ]);
    expect(setLineQty(c, B, Number.NaN)).toEqual(c);
    c = setLineQty(c, A, 0);
    expect(c).toEqual([{ v: B, q: 10 }]);
    expect(cartCount(c)).toBe(10);
  });

  it("refuses instead of silently dropping or capping", () => {
    expect(() => addToCart([{ v: A, q: 10 }], A, 1)).toThrow(CartError);
    expect(() => addToCart([], "not-a-uuid", 1)).toThrow(CartError);
    const full = Array.from({ length: 30 }, (_, i) => ({
      v: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
      q: 1,
    }));
    expect(() => addToCart(full, A, 1)).toThrow(/full/);
    expect(addToCart([], A, Number.NaN)).toEqual([{ v: A, q: 1 }]);
  });
});

describe("helpers", () => {
  it("has 8 divisions and 64 districts", () => {
    expect(Object.keys(BD_LOCATIONS)).toHaveLength(8);
    expect(Object.values(BD_LOCATIONS).flat()).toHaveLength(64);
    expect(isValidLocation("Dhaka", "Gazipur")).toBe(true);
    expect(isValidLocation("Dhaka", "Sylhet")).toBe(false);
  });

  it("normalises BD phone numbers", () => {
    expect(normalizeBdPhone("+880 1712-345678")).toBe("01712345678");
    expect(normalizeBdPhone("01812345678")).toBe("01812345678");
    expect(normalizeBdPhone("01212345678")).toBeNull();
    expect(normalizeBdPhone("12345")).toBeNull();
  });

  it("slugifies titles", () => {
    expect(slugify("Oxford Cotton Shirt — Navy!")).toBe("oxford-cotton-shirt-navy");
    expect(slugify("  Café & Co ")).toBe("cafe-and-co");
  });
});

describe("order status", () => {
  it("allows only forward moves along the flow", () => {
    expect(canTransition("pending", "confirmed")).toBe(true);
    expect(canTransition("pending", "shipped")).toBe(false);
    expect(canTransition("shipped", "cancelled")).toBe(false);
    expect(canTransition("delivered", "returned")).toBe(true);
    expect(canTransition("cancelled", "pending")).toBe(false);
  });

  it("restocks only on cancel and return", () => {
    expect(restocksOn("cancelled")).toBe(true);
    expect(restocksOn("returned")).toBe(true);
    expect(restocksOn("shipped")).toBe(false);
  });
});

describe("category tree", () => {
  const flat = [
    { id: "men", parentId: null, name: "Men" },
    { id: "shirts", parentId: "men", name: "Shirts" },
    { id: "oxford", parentId: "shirts", name: "Oxford" },
    { id: "women", parentId: null, name: "Women" },
    { id: "orphan", parentId: "hidden", name: "Orphan" },
  ];

  it("nests children and keeps orphans as roots", () => {
    const tree = buildCategoryTree(flat);
    expect(tree.map((n) => n.id)).toEqual(["men", "women", "orphan"]);
    expect(tree[0]!.children[0]!.children[0]!.id).toBe("oxford");
  });

  it("flattens depth-first with depth", () => {
    const rows = flattenCategoryTree(buildCategoryTree(flat));
    expect(rows.map((r) => `${r.id}:${r.depth}`)).toEqual([
      "men:0",
      "shirts:1",
      "oxford:2",
      "women:0",
      "orphan:0",
    ]);
  });

  it("walks ancestry and descendants, and survives cycles", () => {
    expect(categoryAncestry(flat, "oxford").map((c) => c.id)).toEqual(["men", "shirts", "oxford"]);
    expect(categoryDescendantIds(flat, "men")).toEqual(["men", "shirts", "oxford"]);
    const loop = [
      { id: "a", parentId: "b" },
      { id: "b", parentId: "a" },
    ];
    expect(categoryAncestry(loop, "a").map((c) => c.id)).toEqual(["b", "a"]);
    expect(buildCategoryTree(loop)).toEqual([]);
  });
});
