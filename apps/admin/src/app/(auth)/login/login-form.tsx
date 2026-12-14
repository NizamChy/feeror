"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CircleAlert, LoaderCircle } from "lucide-react";
import { signIn } from "@feeror/auth/client";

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
        if (res.error) {
          setPending(false);
          return setError(res.error.message ?? "Sign in failed");
        }
        router.push(next);
        router.refresh();
      }}
    >
      <label className="block text-sm">
        <span className="mb-1.5 block text-[13px] font-medium text-iron">Email</span>
        <input name="email" type="email" required autoComplete="email" className="field" />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block text-[13px] font-medium text-iron">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className="field" />
      </label>
      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-sm text-danger">
          <CircleAlert size={16} strokeWidth={1.75} aria-hidden />
          {error}
        </p>
      )}
      <button disabled={pending} className="btn btn-dark w-full !py-3.5">
        {pending && <LoaderCircle size={16} strokeWidth={1.75} className="animate-spin" aria-hidden />}
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
