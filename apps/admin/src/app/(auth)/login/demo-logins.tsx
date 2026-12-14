"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CircleAlert, LoaderCircle, ShieldCheck, User, UserCog, type LucideIcon } from "lucide-react";
import { signIn } from "@feeror/auth/client";
import { DEMO_PASSWORD, DEMO_STAFF } from "@feeror/core/demo";

const ROLE: Record<string, { icon: LucideIcon; blurb: string }> = {
  admin: { icon: ShieldCheck, blurb: "Full access, including staff and settings" },
  manager: { icon: UserCog, blurb: "Orders, inventory and catalog" },
  staff: { icon: User, blurb: "Orders and inventory" },
};

export function DemoLogins({ next }: { next: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="mt-8">
      <div className="mb-4 flex items-center gap-3 text-xs text-stone">
        <span className="h-px flex-1 bg-line" aria-hidden />
        or try a demo account
        <span className="h-px flex-1 bg-line" aria-hidden />
      </div>
      <div className="space-y-2">
        {DEMO_STAFF.map((a) => {
          const role = ROLE[a.role] ?? { icon: User, blurb: "" };
          const Icon = role.icon;
          const isBusy = busy === a.email;
          return (
            <button
              key={a.email}
              type="button"
              disabled={busy !== null}
              aria-label={`Sign in as ${a.label}`}
              onClick={async () => {
                setBusy(a.email);
                setError(null);
                const res = await signIn.email({ email: a.email, password: DEMO_PASSWORD });
                if (res.error) {
                  setBusy(null);
                  return setError(res.error.message ?? "Sign in failed");
                }
                router.push(next);
                router.refresh();
              }}
              className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left transition-colors duration-200 hover:border-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-canvas text-iron transition-colors duration-200 group-hover:bg-ink group-hover:text-surface">
                <Icon size={18} strokeWidth={1.75} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{a.label}</span>
                <span className="block truncate text-xs text-stone">{role.blurb}</span>
              </span>
              {isBusy ? (
                <LoaderCircle size={18} strokeWidth={1.75} className="animate-spin text-stone" aria-hidden />
              ) : (
                <ArrowRight
                  size={18}
                  strokeWidth={1.75}
                  className="text-stone transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-ink"
                  aria-hidden
                />
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-stone">
        Password for all: <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-iron">{DEMO_PASSWORD}</code>
      </p>
      {error && (
        <p role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-danger">
          <CircleAlert size={16} strokeWidth={1.75} aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
