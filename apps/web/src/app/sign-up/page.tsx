import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { AuthShell } from "@/components/auth-shell";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

export default function SignUpPage() {
  return (
    <AuthShell title="Create account" intro="Track orders, save your address and check out faster.">
      <AuthForm mode="sign-up" />
    </AuthShell>
  );
}
