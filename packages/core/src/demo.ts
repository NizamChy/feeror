import type { Role } from "./demo-role.ts";

/**
 * Public demo accounts, shown on the sign-in pages so reviewers can try every role.
 * Created by `npm run seed:demo`. Remove them (and this list) before a real launch.
 */
export const DEMO_PASSWORD = "feeror-demo-2026";

export const DEMO_ACCOUNTS: readonly { label: string; name: string; email: string; role: Role }[] =
  [
    { label: "Owner (admin)", name: "Feeror Owner", email: "owner@feeror.demo", role: "admin" },
    { label: "Manager", name: "Demo Manager", email: "manager@feeror.demo", role: "manager" },
    { label: "Staff", name: "Demo Staff", email: "staff@feeror.demo", role: "staff" },
    { label: "Customer", name: "Demo Customer", email: "customer@feeror.demo", role: "customer" },
  ];

export const DEMO_STAFF = DEMO_ACCOUNTS.filter((a) => a.role !== "customer");
export const DEMO_CUSTOMER = DEMO_ACCOUNTS.find((a) => a.role === "customer")!;
