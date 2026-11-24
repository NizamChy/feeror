import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
export { toNextJsHandler } from "better-auth/next-js";
export { getSessionCookie } from "better-auth/cookies";
import { db, schema } from "@ferror/db";

export type Role = "customer" | "staff" | "manager" | "admin";
export const STAFF_ROLES: readonly Role[] = ["staff", "manager", "admin"];

/**
 * One Better Auth config shared by storefront and admin. Each app mounts it at /api/auth
 * and sets its own BETTER_AUTH_URL; cookies are scoped per app domain.
 */
export const auth = betterAuth({
  appName: "Ferror",
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
    schema: {
      users: schema.users,
      sessions: schema.sessions,
      accounts: schema.accounts,
      verifications: schema.verifications,
    },
  }),
  emailAndPassword: { enabled: true, minPasswordLength: 8, autoSignIn: true },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: false },
      phone: { type: "string", required: false, input: true },
    },
  },
  session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
  advanced: { cookiePrefix: "ferror" },
  rateLimit: { enabled: true, window: 60, max: 30 },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
export type SessionUser = Session["user"] & { role: Role };

export function isStaff(user: { role?: string | null } | null | undefined): boolean {
  return !!user && STAFF_ROLES.includes(user.role as Role);
}
