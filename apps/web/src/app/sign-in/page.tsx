import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { AuthShell } from "@/components/auth-shell";
import { DemoSignIn } from "@/components/demo-sign-in";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage() {
  return (
    <AuthShell title="Welcome back" intro="Sign in to track orders and check out faster.">
      <AuthForm mode="sign-in" />
      <DemoSignIn />
    </AuthShell>
  );
}
