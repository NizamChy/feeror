import { ArrowRight, Quote } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BestSellers, type ProductTab } from "@/components/home/best-sellers";
import { FeaturedCarousel, type FeaturedSlide } from "@/components/home/featured-carousel";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { HeroRail } from "@/components/home/hero-rail";
import { Reveal } from "@/components/reveal";
import { cachedCategories, cachedProducts } from "@/lib/data";
import { heroSlides, photo, photoFor } from "@/lib/editorial";

/** Sample testimonials for the demo store. Replace with real customer reviews before launch. */
const reviews = [
  {
    quote:
      "The Oxford shirt feels far more expensive than it is. Washed it ten times and the collar still sits right.",
    name: "Tanvir Ahmed",
    place: "Dhanmondi, Dhaka",
    tilt: "-rotate-[5deg]",
  },
  {
    quote:
      "Ordered my Eid panjabi on Monday, paid cash at the door on Wednesday. Fit was exactly as the size guide said.",
    name: "Rafiq Hasan",
    place: "Chattogram",
    tilt: "rotate-[4deg]",
  },
  {
    quote:
      "Exchanged a size without any back and forth. The linen shirt is now the thing I wear most.",
    name: "Nusrat Jahan",
    place: "Sylhet",
    tilt: "rotate-[-2deg]",
  },
];

export default async function Home() {
  const [newIn, categories] = await Promise.all([
    cachedProducts({ sort: "new", limit: 8 }),
    cachedCategories(),
  ]);
  // Read each category in full (cached) so counts and "from" prices are true, then show 8.
  const byCategory = await Promise.all(
    categories.map(async (c) => {
      const all = await cachedProducts({ categorySlug: c.slug, limit: 500 });
      return {
        category: c,
        products: all.slice(0, 8),
        count: all.length,
        from: all.length ? Math.min(...all.map((p) => p.minPrice)) : null,
      };
    }),
  );

  // One piece from every category first, so a single new drop never fills the whole rail.
  const railProducts = [
    ...byCategory.flatMap(({ products }) => products.slice(0, 1)),
    ...byCategory.flatMap(({ products }) => products.slice(1, 2)),
  ]
    .filter((p, i, all) => p.image && all.findIndex((q) => q.id === p.id) === i)
    .slice(0, 8);
  const railItems = railProducts.map((p) => ({
    slug: p.slug,
    title: p.title,
    image: p.image!,
    price: p.minPrice,
    colours: p.colours,
  }));

  const slides: FeaturedSlide[] = byCategory.map(({ category, count, from }) => ({
    title: category.name,
    label: `${count} ${count === 1 ? "style" : "styles"}`,
    image: photoFor(category.slug),
    href: `/c/${category.slug}`,
    from,
  }));

  const tabs: ProductTab[] = [
    { key: "all", label: "All", href: "/shop", products: newIn },
    ...byCategory
      .filter((c) => c.products.length > 0)
      .map(({ category, products }) => ({
        key: category.slug,
        label: category.name,
        href: `/c/${category.slug}`,
        products,
      })),
  ];

  return (
    <>
      <HeroCarousel slides={heroSlides} />
      <HeroRail items={railItems} />

      {/* Shop by category */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-8 md:pt-28">
        <div className="mb-10 flex items-end justify-between gap-6">
          <h2 className="font-display text-[clamp(2.2rem,5vw,3.75rem)] leading-none">
            Shop by category
          </h2>
          <Link
            href="/shop"
            className="group hidden items-center gap-2 text-sm font-semibold sm:flex"
          >
            View all
            <ArrowRight
              size={16}
              strokeWidth={1.75}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
        <Reveal>
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {byCategory.map(({ category, count }) => (
              <Link
                key={category.id}
                href={`/c/${category.slug}`}
                className="group relative aspect-[4/5] w-[72vw] shrink-0 snap-start overflow-hidden rounded-3xl bg-mist sm:w-auto"
              >
                <Image
                  src={photoFor(category.slug)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 72vw"
                  className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0)_50%,rgb(0_0_0/0.6)_100%)]" />
                <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 text-surface">
                  <div>
                    <p className="font-display text-3xl">{category.name}</p>
                    <p className="mt-1 text-sm text-surface/75">
                      {count} {count === 1 ? "piece" : "pieces"}
                    </p>
                  </div>
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-surface/20 backdrop-blur-md transition-colors duration-300 group-hover:bg-surface group-hover:text-ink">
                    <ArrowRight size={18} strokeWidth={1.75} />
                  </span>
                </div>
              </Link>
            ))}
            <Link
              href="/shop"
              className="group relative flex aspect-[4/5] w-[72vw] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl bg-ink p-6 text-surface sm:w-auto"
            >
              <p className="font-display text-[clamp(2rem,3vw,2.6rem)] leading-[1.05]">
                Everything, in one place
              </p>
              <div className="flex items-end justify-between gap-3">
                <p className="text-sm text-surface/70">Men, women and kids</p>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-surface/15 transition-colors duration-300 group-hover:bg-surface group-hover:text-ink">
                  <ArrowRight size={18} strokeWidth={1.75} />
                </span>
              </div>
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Featured collections */}
      <section className="overflow-hidden pt-24 md:pt-32">
        <h2 className="mb-12 text-center font-display text-[clamp(2rem,5vw,3.75rem)] leading-none tracking-[0.08em] uppercase">
          Featured collections
        </h2>
        <FeaturedCarousel slides={slides} />
      </section>

      {/* Best sellers */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-8 md:pt-32">
        <h2 className="mb-8 font-display text-[clamp(2.2rem,5vw,3.75rem)] leading-none">
          New &amp; popular
        </h2>
        <BestSellers tabs={tabs} />
      </section>

      {/* Editorial: the panjabi edit */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-8 md:pt-32">
        <Reveal>
          <div className="grid overflow-hidden rounded-[32px] bg-ink text-surface md:grid-cols-2">
            <div className="relative aspect-[4/5] md:aspect-auto md:min-h-[620px]">
              <Image
                src={photo.panjabiWhite}
                alt="A man in a white panjabi"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-between gap-10 p-8 md:p-14">
              <div>
                <p className="text-sm text-surface/60">For Eid, weddings and every Friday</p>
                <h2 className="mt-4 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02]">
                  The panjabi edit
                </h2>
                <p className="mt-6 max-w-sm leading-relaxed text-surface/70">
                  Cotton voile for the heat, jacquard for the evenings that matter. Cut with a
                  hidden placket and real side pockets.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/c/panjabi" className="btn bg-surface text-ink hover:bg-mist">
                    Shop panjabi
                  </Link>
                  <Link
                    href="/shop?gender=men"
                    className="btn border border-surface/30 text-surface hover:border-surface"
                  >
                    All menswear
                  </Link>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                  <Image
                    src={photo.panjabiBlue}
                    alt=""
                    fill
                    sizes="25vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                  <Image
                    src={photo.panjabiOutdoor}
                    alt=""
                    fill
                    sizes="25vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Reviews */}
      <section className="relative mx-auto max-w-7xl px-4 pt-28 sm:px-8 md:pt-36">
        <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_1.1fr_1fr]">
          <ReviewCard {...reviews[0]!} />
          <div className="order-first text-center lg:order-none">
            <h2 className="font-display text-[clamp(2.6rem,6vw,4.8rem)] leading-[0.95] font-bold tracking-tight uppercase">
              Worn daily,
              <br />
              loved for years
            </h2>
            <p className="mx-auto mt-5 max-w-xs text-[15px] text-stone">
              What people say after living in Feeror for a season.
            </p>
            <Link
              href="/shop"
              className="relative mx-auto mt-8 grid h-28 w-28 place-items-center rounded-full text-center font-display text-lg leading-tight text-oxide transition-transform hover:scale-105"
            >
              <span className="absolute inset-0 animate-spin-slow rounded-full border-2 border-dashed border-oxide/70" />
              Find
              <br />
              yours
            </Link>
          </div>
          <div className="grid gap-10">
            <ReviewCard {...reviews[1]!} />
            <ReviewCard {...reviews[2]!} />
          </div>
        </div>
      </section>
    </>
  );
}

function ReviewCard({ quote, name, place, tilt }: (typeof reviews)[number]) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("");
  return (
    <figure
      className={`relative mx-auto w-full max-w-sm ${tilt} transition-transform duration-500 hover:rotate-0`}
    >
      <div className="rounded-sm bg-surface p-7 pb-12 shadow-[0_20px_40px_-24px_rgb(0_0_0/0.25)]">
        <Quote size={28} strokeWidth={1.5} className="fill-mist text-mist" />
        <blockquote className="mt-3 leading-relaxed text-ink/75">{quote}</blockquote>
      </div>
      <figcaption className="absolute -bottom-6 left-6 flex items-center gap-3 rounded-sm bg-surface py-2.5 pr-5 pl-2.5 shadow-[0_10px_24px_-12px_rgb(0_0_0/0.3)]">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-mist text-xs font-bold">
          {initials}
        </span>
        <span>
          <span className="block text-sm font-semibold">{name}</span>
          <span className="block text-xs text-stone">{place}</span>
        </span>
      </figcaption>
    </figure>
  );
}
