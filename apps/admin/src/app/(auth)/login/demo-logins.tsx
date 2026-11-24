"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "@ferror/auth/client";
import { DEMO_PASSWORD, DEMO_STAFF } from "@ferror/core/demo";

export function DemoLogins({ next }: { next: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="mt-6 border-t border-line pt-4">
      <p className="mb-3 text-xs uppercase tracking-widest text-stone">Demo accounts</p>
      <div className="grid grid-cols-3 gap-2">
        {DEMO_STAFF.map((a) => (
          <button
            key={a.email}
            type="button"
            disabled={busy !== null}
            onClick={async () => {
              setBusy(a.email);
              setError(null);
              const res = await signIn.email({ email: a.email, password: DEMO_PASSWORD });
              setBusy(null);
              if (res.error) return setError(res.error.message ?? "Sign in failed");
              router.push(next);
              router.refresh();
            }}
            className="border border-line px-2 py-2 text-xs hover:border-ink disabled:opacity-50"
          >
            {busy === a.email ? "…" : a.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-stone">
        Password for all: <code>{DEMO_PASSWORD}</code>
      </p>
      {error && <p className="mt-2 text-sm text-oxide">{error}</p>}
    </div>
  );
}
