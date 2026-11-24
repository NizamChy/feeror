import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

export default function SignUpPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <h1 className="mb-3 text-center font-display text-4xl">Create account</h1>
      <p className="mb-8 text-center text-sm text-stone">Track orders and check out faster.</p>
      <AuthForm mode="sign-up" />
    </div>
  );
}
