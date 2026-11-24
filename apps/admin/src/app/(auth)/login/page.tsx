import type { Metadata } from "next";
import Link from "next/link";
import { db, eq, schema, sql } from "@ferror/db";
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
      <h1 className="mb-6 font-display text-2xl">Staff sign in</h1>
      {denied && (
        <p className="mb-4 bg-oxide/10 p-3 text-sm text-oxide">
          This account does not have admin access.
        </p>
      )}
      <LoginForm next={safeNext} />
      <DemoLogins next={safeNext} />
      {noStaffYet && (
        <p className="mt-6 border-t border-line pt-4 text-sm text-stone">
          First time here?{" "}
          <Link href="/setup" className="text-ink underline underline-offset-4">
            Create the owner account
          </Link>
        </p>
      )}
    </>
  );
}
