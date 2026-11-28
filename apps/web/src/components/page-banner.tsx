import Image from "next/image";

/** Rounded banner at the top of listing pages. With `image` it becomes a photo banner. */
export function PageBanner({
  title,
  body,
  image,
  rail,
}: {
  title: string;
  body?: string | null;
  image?: string;
  rail?: string[];
}) {
  if (image) {
    return (
      <div className="relative isolate overflow-hidden rounded-[28px] bg-ink">
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-[50%_30%] opacity-80"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(0_0_0/0.65)_0%,rgb(0_0_0/0.1)_70%)]" />
        <div className="px-7 py-16 text-surface md:px-14 md:py-24">
          <h1 className="animate-fade-up font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
            {title}
          </h1>
          {body && (
            <p className="mt-4 max-w-md animate-fade-up text-surface/80 [animation-delay:100ms]">
              {body}
            </p>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="relative grid overflow-hidden rounded-[28px] bg-[linear-gradient(110deg,#e9e6df_0%,#f4f3ef_60%,#ecebe6_100%)] md:grid-cols-[1fr_1.3fr]">
      <div className="px-7 py-14 md:px-14 md:py-20">
        <h1 className="animate-fade-up font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.92] font-bold uppercase">
          {title}
        </h1>
        {body && (
          <p className="mt-5 max-w-xs animate-fade-up text-ink/70 [animation-delay:100ms]">
            {body}
          </p>
        )}
      </div>
      {rail && rail.length > 0 && (
        <div aria-hidden className="relative hidden md:block">
          <div className="absolute top-10 right-10 left-4 h-2 rounded-full bg-[linear-gradient(180deg,#8a8d91,#2b2d2f)]" />
          <div className="absolute top-[44px] right-14 left-8 flex justify-around">
            {rail.slice(0, 5).map((src, i) => (
              <div
                key={src}
                className="w-[clamp(84px,8vw,118px)] origin-[50%_0] animate-[rail-in_0.9s_var(--ease-out-soft)_both]"
                style={{ animationDelay: `${150 + i * 90}ms` }}
              >
                <div className="mx-auto h-5 w-0.5 bg-[#8E8F91]" />
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl shadow-[0_14px_24px_-14px_rgb(0_0_0/0.45)]">
                  <Image src={src} alt="" fill sizes="118px" className="object-cover" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
