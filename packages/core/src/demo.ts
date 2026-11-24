import type { Role } from "./demo-role.ts";

/**
 * Public demo accounts, shown on the sign-in pages so reviewers can try every role.
 * Created by `npm run seed:demo`. Remove them (and this list) before a real launch.
 */
export const DEMO_PASSWORD = "ferror-demo-2026";

export const DEMO_ACCOUNTS: readonly { label: string; name: string; email: string; role: Role }[] = [
  { label: "Owner (admin)", name: "Ferror Owner", email: "owner@ferror.demo", role: "admin" },
  { label: "Manager", name: "Demo Manager", email: "manager@ferror.demo", role: "manager" },
  { label: "Staff", name: "Demo Staff", email: "staff@ferror.demo", role: "staff" },
  { label: "Customer", name: "Demo Customer", email: "customer@ferror.demo", role: "customer" },
];

export const DEMO_STAFF = DEMO_ACCOUNTS.filter((a) => a.role !== "customer");
export const DEMO_CUSTOMER = DEMO_ACCOUNTS.find((a) => a.role === "customer")!;
