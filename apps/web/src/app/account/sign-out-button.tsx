"use client";

import { useRouter } from "next/navigation";
import { signOut } from "@ferror/auth/client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await signOut();
        router.push("/");
        router.refresh();
      }}
      className="text-sm underline underline-offset-4 hover:text-oxide"
    >
      Sign out
    </button>
  );
}
