import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { db, eq, schema } from "@ferror/db";
import { setupAllowed } from "./guard";
import { SetupForm } from "./setup-form";

export const metadata: Metadata = { title: "Set up owner account" };

export default async function SetupPage({ searchParams }: PageProps<"/setup">) {
  const { token } = await searchParams;
  if (!setupAllowed(typeof token === "string" ? token : null)) redirect("/login");
  const admin = await db.query.users.findFirst({ where: eq(schema.users.role, "admin") });
  if (admin) redirect("/login");

  return (
    <>
      <h1 className="font-display text-3xl">Create the owner account</h1>
      <p className="mt-1.5 mb-7 text-sm text-stone">
        This one-time step creates the first admin. It disappears once an admin exists.
      </p>
      <SetupForm token={typeof token === "string" ? token : ""} />
    </>
  );
}
