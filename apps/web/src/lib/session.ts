import "server-only";
import { headers } from "next/headers";
import { connection } from "next/server";
import { auth } from "@ferror/auth";

/** Current signed-in user, or null. Reads the request, so call it inside <Suspense>. */
export async function getUser() {
  await connection();
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}
