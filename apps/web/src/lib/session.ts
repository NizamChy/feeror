import "server-only";
import { headers } from "next/headers";
import { auth } from "@ferror/auth";

/** Current signed-in user, or null. Reads the request, so call it inside <Suspense>. */
export async function getUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}
