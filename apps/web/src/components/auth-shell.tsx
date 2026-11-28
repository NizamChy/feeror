import Image from "next/image";
import { photo } from "@/lib/editorial";

/** Split layout for sign-in / sign-up: editorial photo on the left, form on the right. */
export function AuthShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-8 md:grid-cols-2 md:py-12">
      <div className="relative hidden min-h-[620px] overflow-hidden rounded-[28px] bg-mist md:block">
        <Image src={photo.linen} alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0)_55%,rgb(0_0_0/0.55)_100%)]" />
        <p className="absolute right-8 bottom-8 left-8 font-display text-3xl leading-tight text-surface">
          Clothes you reach for first, every morning.
        </p>
      </div>
      <div className="flex flex-col justify-center rounded-[28px] bg-surface px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <h1 className="font-display text-[clamp(2.2rem,4vw,3rem)] leading-none">{title}</h1>
          <p className="mt-3 mb-8 text-stone">{intro}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
