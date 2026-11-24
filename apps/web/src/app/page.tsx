import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { cachedCategories, cachedProducts } from "@/lib/data";

const tones = ["bg-iron", "bg-oxide", "bg-stone", "bg-ink", "bg-[#5B5E3A]", "bg-[#1F2B44]"];

const promises = [
  { title: "Cash on Delivery", body: "Pay when it arrives, in all 64 districts" },
  { title: "7-day exchange", body: "Wrong size? We'll swap it" },
  { title: "Made to last", body: "Honest fabrics, checked seam by seam" },
];

export default async function Home() {
  const [newIn, categories] = await Promise.all([
    cachedProducts({ sort: "new", limit: 8 }),
    cachedCategories(),
  ]);

  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-8 md:grid-cols-2 md:py-24">
        <div className="flex flex-col justify-center">
          <p className="mb-6 text-xs tracking-[0.3em] text-oxide uppercase">Winter 2026 collection</p>
          <h1 className="font-display text-5xl leading-[1.05] font-medium md:text-7xl">
            Forged for
            <br />
            every day.
          </h1>
          <p className="mt-6 max-w-md text-lg text-iron">
            Considered essentials in honest fabrics, cut to last for years.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="bg-ink px-8 py-4 text-sm tracking-widest text-bone uppercase transition hover:bg-oxide"
            >
              Shop new in
            </Link>
            <Link
              href="/c/panjabi"
              className="border border-ink px-8 py-4 text-sm tracking-widest uppercase transition hover:bg-ink hover:text-bone"
            >
              Panjabi edit
            </Link>
          </div>
        </div>
        <div className="relative aspect-[4/5] bg-iron">
          <div className="absolute inset-6 border border-bone/20" />
          <p className="absolute bottom-10 left-10 max-w-[14rem] font-display text-3xl leading-tight text-bone italic">
            The Winter Edit
          </p>
          <Link
            href="/shop"
            className="absolute right-10 bottom-10 text-xs tracking-widest text-bone/80 uppercase underline underline-offset-4"
          >
            Explore
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-8">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-display text-3xl md:text-4xl">New in</h2>
          <Link href="/shop" className="text-sm underline underline-offset-4 hover:text-oxide">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {newIn.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-8">
        <h2 className="mb-8 font-display text-3xl md:text-4xl">Shop by category</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {categories.map((c, i) => (
            <Link
              key={c.id}
              href={`/c/${c.slug}`}
              className={`group flex aspect-[4/3] flex-col justify-end p-6 text-bone ${tones[i % tones.length]}`}
            >
              <span className="font-display text-2xl group-hover:underline md:text-3xl">{c.name}</span>
              <span className="mt-1 text-xs tracking-widest uppercase opacity-70">Shop now</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-8 md:grid-cols-3">
          {promises.map((p) => (
            <div key={p.title}>
              <p className="font-display text-xl">{p.title}</p>
              <p className="mt-1 text-sm text-stone">{p.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
