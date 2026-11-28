import { requireRole } from "@/lib/auth";
import { storefrontUrl } from "@/lib/storefront";
import { AdminShell } from "@/components/admin-shell";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("staff");

  return (
    <AdminShell user={{ name: user.name, email: user.email, role: user.role }} storeUrl={storefrontUrl()}>
      {children}
    </AdminShell>
  );
}
