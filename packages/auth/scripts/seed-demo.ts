/**
 * Creates (or resets) the demo accounts listed in @ferror/core/demo.
 * Usage: npm run seed:demo
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
config({ path: resolve(root, ".env"), quiet: true });
process.env.BETTER_AUTH_URL ??= "http://localhost:3001";

const { auth } = await import("../src/index.ts");
const { db, eq, schema } = await import("@ferror/db");
const { DEMO_ACCOUNTS, DEMO_PASSWORD } = await import("@ferror/core/demo");

for (const a of DEMO_ACCOUNTS) {
  let user = await db.query.users.findFirst({ where: eq(schema.users.email, a.email) });
  if (!user) {
    const res = await auth.api.signUpEmail({
      body: { name: a.name, email: a.email, password: DEMO_PASSWORD },
    });
    user = { ...res.user, role: "customer" } as typeof user;
  }
  await db
    .update(schema.users)
    .set({ role: a.role, emailVerified: true })
    .where(eq(schema.users.id, user!.id));
  console.log(`✓ ${a.label.padEnd(14)} ${a.email}`);
}
process.exit(0);
