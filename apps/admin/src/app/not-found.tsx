import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-5 text-center text-ink">
      <div>
        <p className="text-sm text-stone">404</p>
        <h1 className="mt-3 text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-stone">It may have been moved or deleted.</p>
        <Link href="/" className="btn btn-dark mt-6 inline-flex">
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
