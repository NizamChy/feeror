import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth, type Role } from "@ferror/auth";

const RANK: Record<Role, number> = { customer: 0, staff: 1, manager: 2, admin: 3 };

export const getStaffSession = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
});

export type StaffUser = { id: string; name: string; email: string; role: Role };

/**
 * Use at the top of every admin page and server action.
 * staff: orders and inventory · manager: + catalogue · admin: + staff and settings.
 */
export async function requireRole(min: Exclude<Role, "customer"> = "staff"): Promise<StaffUser> {
  const user = await getStaffSession();
  if (!user) redirect("/login");
  const role = ((user as { role?: string }).role ?? "customer") as Role;
  if (RANK[role] < RANK[min]) redirect(RANK[role] === 0 ? "/login?denied=1" : "/?denied=1");
  return { id: user.id, name: user.name, email: user.email, role };
}
