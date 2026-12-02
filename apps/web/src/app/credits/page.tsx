import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { DEMO_PHOTO_CREDITS } from "@feeror/core/demo-photos";
import { EDITORIAL_CREDITS } from "@/lib/editorial";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "The photographers whose work appears on the Feeror demo store.",
};

const utm = "utm_source=feeror&utm_medium=referral";

export default function CreditsPage() {
  // One entry per photographer, with every photo of theirs we use.
  const byPerson = new Map<string, { name: string; username: string; photos: string[] }>();
  for (const c of [...EDITORIAL_CREDITS, ...DEMO_PHOTO_CREDITS]) {
    const entry = byPerson.get(c.username) ?? { name: c.name, username: c.username, photos: [] };
    if (!entry.photos.includes(c.id)) entry.photos.push(c.id);
    byPerson.set(c.username, entry);
  }
  const people = [...byPerson.values()].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
      <h1 className="font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-none">Photo credits</h1>
      <p className="mt-4 max-w-xl leading-relaxed text-ink/70">
        The photos on this store are by these photographers, shared on{" "}
        <a
          href={`https://unsplash.com/?${utm}`}
          className="font-semibold underline underline-offset-4"
        >
          Unsplash
        </a>
        . Thank you. {people.length} photographers,{" "}
        {people.reduce((n, p) => n + p.photos.length, 0)} photos.
      </p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {people.map((p) => (
          <li key={p.username}>
            <a
              href={`https://unsplash.com/@${p.username}?${utm}`}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-4 rounded-2xl bg-surface p-3 pr-5 transition hover:ring-1 hover:ring-ink"
            >
              <div className="flex -space-x-3">
                {p.photos.slice(0, 3).map((id) => (
                  <span
                    key={id}
                    className="relative h-14 w-11 overflow-hidden rounded-lg ring-2 ring-surface"
                  >
                    <Image
                      src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=120&h=150&q=60`}
                      alt=""
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </span>
                ))}
              </div>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{p.name}</span>
                <span className="block text-sm text-stone">
                  {p.photos.length} {p.photos.length === 1 ? "photo" : "photos"}
                </span>
              </span>
              <ArrowUpRight
                size={17}
                strokeWidth={1.75}
                className="text-stone transition group-hover:text-ink"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
