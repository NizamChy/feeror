import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@ferror/ui/logo";

const nav = ["New In", "Men", "Women", "Essentials", "Lookbook"];

const categories = [
  { name: "Shirts", note: "Oxford, poplin, linen", tone: "bg-iron text-bone" },
  { name: "Panjabi", note: "Festive and everyday", tone: "bg-oxide text-bone" },
  { name: "T-Shirts", note: "Heavyweight cotton", tone: "bg-stone text-bone" },
  { name: "Trousers", note: "Chinos and tailored", tone: "bg-ink text-bone" },
];

const promises = [
  { title: "Cash on Delivery", body: "Across all 64 districts" },
  { title: "7-day exchange", body: "Wrong size? We'll swap it" },
  { title: "bKash and cards", body: "Secured by SSLCommerz" },
];

export default function Home() {
  return (
    <>
      <div className="bg-ink py-2 text-center text-xs tracking-widest text-bone uppercase">
        Free delivery inside Dhaka on orders over ৳2,500
      </div>

      <header className="sticky top-0 z-20 border-b border-line bg-bone/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <nav className="hidden gap-7 text-sm md:flex">
            {nav.map((item) => (
              <Link key={item} href="#" className="hover:text-oxide">
                {item}
              </Link>
            ))}
          </nav>
          <Link href="/" aria-label="Ferror home">
            <Logo className="h-5 w-auto" />
          </Link>
          <div className="flex gap-5 text-sm">
            <Link href="#" className="hover:text-oxide">
              Search
            </Link>
            <Link href="#" className="hover:text-oxide">
              Account
            </Link>
            <Link href="#" className="hover:text-oxide">
              Bag (0)
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-8 md:grid-cols-2 md:py-32">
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
                href="#"
                className="bg-ink px-8 py-4 text-sm tracking-widest text-bone uppercase transition hover:bg-oxide"
              >
                Shop new in
              </Link>
              <Link
                href="#"
                className="border border-ink px-8 py-4 text-sm tracking-widest uppercase transition hover:bg-ink hover:text-bone"
              >
                View lookbook
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/5] bg-iron">
            <div className="absolute inset-6 border border-bone/20" />
            <span className="absolute bottom-8 left-8 font-display text-2xl text-bone/80 italic">
              Campaign image
            </span>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-8">
          <div className="mb-8 flex items-end justify-between">
            <h2 className="font-display text-3xl md:text-4xl">Shop by category</h2>
            <Link href="#" className="text-sm underline underline-offset-4 hover:text-oxide">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.map((c) => (
              <Link
                key={c.name}
                href="#"
                className={`group flex aspect-[3/4] flex-col justify-end p-5 ${c.tone}`}
              >
                <span className="font-display text-2xl group-hover:underline">{c.name}</span>
                <span className="mt-1 text-xs opacity-80">{c.note}</span>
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
      </main>

      <footer className="bg-ink text-bone">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:px-8 md:flex-row md:items-end md:justify-between">
          <div>
            <Logo tone="light" className="h-6 w-auto" />
            <p className="mt-3 text-sm text-bone/60">Forged for every day.</p>
          </div>
          <p className="text-xs text-bone/50">© <CurrentYear /> Ferror. Dhaka, Bangladesh.</p>
        </div>
      </footer>
    </>
  );
}

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
