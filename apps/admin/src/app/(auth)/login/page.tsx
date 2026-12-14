import type { Metadata } from "next";
import Link from "next/link";
import { db, eq, schema, sql } from "@feeror/db";
import { DemoLogins } from "./demo-logins";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { denied, next } = await searchParams;
  const [staff] = await db
    .select({ n: sql<number>`count(*)`.mapWith(Number) })
    .from(schema.users)
    .where(eq(schema.users.role, "admin"));
  const safeNext = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const noStaffYet = (staff?.n ?? 0) === 0;

  return (
    <>
      <h1 className="font-display text-3xl">Sign in</h1>
      <p className="mt-1.5 mb-7 text-sm text-stone">Use your staff account to manage the store.</p>
      {denied && (
        <p role="alert" className="mb-5 rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger-dark">
          This account does not have admin access.
        </p>
      )}
      <LoginForm next={safeNext} />
      <DemoLogins next={safeNext} />
      {noStaffYet && (
        <p className="mt-8 border-t border-line pt-5 text-sm text-stone">
          First time here?{" "}
          <Link href="/setup" className="font-medium text-ink underline underline-offset-4">
            Create the owner account
          </Link>
        </p>
      )}
    </>
  );
}
