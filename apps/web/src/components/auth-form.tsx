"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn, signUp } from "@ferror/auth/client";

const input = "w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    const res =
      mode === "sign-in"
        ? await signIn.email({ email, password })
        : await signUp.email({ email, password, name: String(f.get("name")) });
    setPending(false);
    if (res.error) {
      setError(res.error.message ?? "Something went wrong");
      return;
    }
    router.push("/account");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {mode === "sign-up" && (
        <label className="block text-sm">
          <span className="mb-1.5 block text-iron">Full name</span>
          <input name="name" required minLength={2} autoComplete="name" className={input} />
        </label>
      )}
      <label className="block text-sm">
        <span className="mb-1.5 block text-iron">Email</span>
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block text-iron">Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
          className={input}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-oxide">
          {error}
        </p>
      )}
      <button
        disabled={pending}
        className="w-full bg-ink py-4 text-sm tracking-widest text-bone uppercase hover:bg-oxide disabled:bg-stone"
      >
        {pending ? "Please wait…" : mode === "sign-in" ? "Sign in" : "Create account"}
      </button>
      <p className="text-center text-sm text-stone">
        {mode === "sign-in" ? (
          <>
            New to Ferror?{" "}
            <Link href="/sign-up" className="text-ink underline underline-offset-4">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/sign-in" className="text-ink underline underline-offset-4">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
