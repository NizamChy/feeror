import Image from "next/image";
import { Logo } from "@feeror/ui/logo";

const PHOTO = "https://images.unsplash.com/photo-1603400521630-9f2de124b33b?w=1200&q=80";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-canvas">
      <div className="relative hidden w-1/2 overflow-hidden bg-ink lg:block">
        <Image src={PHOTO} alt="" fill priority sizes="50vw" className="animate-fade-in object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/40" aria-hidden />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo tone="light" className="h-12 w-auto self-start" />
          <p className="max-w-md animate-fade-up font-display text-4xl leading-tight text-white xl:text-5xl">
            The back office for Feeror.
          </p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md animate-fade-up">
          <Logo className="mb-8 h-11 w-auto lg:hidden" />
          <div className="rounded-3xl border border-line bg-surface p-7 sm:p-10">{children}</div>
          <p className="mt-6 text-center text-xs text-stone">Staff access only.</p>
        </div>
      </div>
    </div>
  );
}
