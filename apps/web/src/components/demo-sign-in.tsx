"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "@feeror/auth/client";
import { DEMO_CUSTOMER, DEMO_PASSWORD } from "@feeror/core/demo";

export function DemoSignIn() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="mt-8 border-t border-line pt-6 text-center">
      <button
        type="button"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setError(null);
          const res = await signIn.email({ email: DEMO_CUSTOMER.email, password: DEMO_PASSWORD });
          setPending(false);
          if (res.error) return setError(res.error.message ?? "Sign in failed");
          router.push("/account");
          router.refresh();
        }}
        className="btn btn-light h-12 w-full"
      >
        {pending ? "Signing in…" : "Try the demo customer account"}
      </button>
      <p className="mt-2 text-xs text-stone">
        {DEMO_CUSTOMER.email} · {DEMO_PASSWORD}
      </p>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
