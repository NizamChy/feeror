"use client";

import { useRouter } from "next/navigation";
import { signOut } from "@feeror/auth/client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await signOut();
        router.push("/");
        router.refresh();
      }}
      className="btn btn-light"
    >
      Sign out
    </button>
  );
}
