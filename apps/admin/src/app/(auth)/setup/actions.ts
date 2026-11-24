"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@ferror/auth";
import { db, eq, schema } from "@ferror/db";
import { setupAllowed } from "./guard";

const setupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
  password: z.string().min(10, "Use at least 10 characters").max(128),
});

export async function createOwnerAction(
  _prev: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  if (!setupAllowed(String(formData.get("token") ?? ""))) redirect("/login");
  const existing = await db.query.users.findFirst({ where: eq(schema.users.role, "admin") });
  if (existing) redirect("/login");

  const parsed = setupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form" };

  try {
    const res = await auth.api.signUpEmail({ body: parsed.data });
    await db.update(schema.users).set({ role: "admin" }).where(eq(schema.users.id, res.user.id));
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not create the account" };
  }
  redirect("/");
}
