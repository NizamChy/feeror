"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "@ferror/auth/client";

const input = "w-full border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-ink";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setError(null);
        const f = new FormData(e.currentTarget);
        const res = await signIn.email({
          email: String(f.get("email")),
          password: String(f.get("password")),
        });
        setPending(false);
        if (res.error) return setError(res.error.message ?? "Sign in failed");
        router.push(next);
        router.refresh();
      }}
    >
      <label className="block text-sm">
        <span className="mb-1 block text-iron">Email</span>
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-iron">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className={input} />
      </label>
      {error && <p className="text-sm text-oxide">{error}</p>}
      <button disabled={pending} className="w-full bg-ink py-3 text-sm text-bone hover:bg-oxide disabled:bg-stone">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
