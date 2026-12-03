import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-5 py-24 text-center">
      <p className="text-sm text-stone">404</p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">This page is off the rail.</h1>
      <p className="mt-4 text-stone">
        The link may be old or mistyped. Try the latest arrivals or search for what you need.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-dark">
          Shop new arrivals
        </Link>
        <Link href="/" className="btn">
          Go home
        </Link>
      </div>
    </section>
  );
}
