import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { DemoSignIn } from "@/components/demo-sign-in";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <h1 className="mb-8 text-center font-display text-4xl">Sign in</h1>
      <AuthForm mode="sign-in" />
      <DemoSignIn />
    </div>
  );
}
