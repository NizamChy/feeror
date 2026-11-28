"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle, LogOut } from "lucide-react";
import { signOut } from "@ferror/auth/client";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      aria-label="Sign out"
      title="Sign out"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await signOut();
        router.push("/login");
        router.refresh();
      }}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-stone transition-colors hover:bg-canvas hover:text-ink disabled:opacity-50"
    >
      {pending ? (
        <LoaderCircle size={18} strokeWidth={1.75} className="animate-spin" aria-hidden />
      ) : (
        <LogOut size={18} strokeWidth={1.75} aria-hidden />
      )}
    </button>
  );
}
