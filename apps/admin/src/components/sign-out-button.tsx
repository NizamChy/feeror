"use client";

import { useRouter } from "next/navigation";
import { signOut } from "@ferror/auth/client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await signOut();
        router.push("/login");
        router.refresh();
      }}
      className="rounded border border-line px-3 py-1.5 text-xs hover:border-ink"
    >
      Sign out
    </button>
  );
}
