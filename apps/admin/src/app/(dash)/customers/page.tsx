import type { Metadata } from "next";
import { db, desc, eq, ilike, or, schema, sql, and } from "@ferror/db";
import { formatPrice } from "@ferror/ui/money";
import { requireRole } from "@/lib/auth";
import { card, inputCls, PageHeader, td, th } from "@/components/ui";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: PageProps<"/customers">) {
  await requireRole("staff");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const u = schema.users;
  const o = schema.orders;

  const rows = await db
    .select({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      createdAt: u.createdAt,
      orders: sql<number>`count(${o.id})`.mapWith(Number),
      spent: sql<number>`coalesce(sum(${o.total}) filter (where ${o.status} not in ('cancelled','returned')), 0)`.mapWith(Number),
    })
    .from(u)
    .leftJoin(o, eq(o.userId, u.id))
    .where(and(eq(u.role, "customer"), q ? or(ilike(u.name, `%${q}%`), ilike(u.email, `%${q}%`)) : undefined))
    .groupBy(u.id)
    .orderBy(desc(u.createdAt))
    .limit(200);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Customers" description="Registered accounts. Guest orders appear under Orders." />
      <form className="mb-4 ml-auto w-64">
        <input name="q" defaultValue={q} placeholder="Name or email" className={inputCls} />
      </form>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="border-b border-line">
            <tr>
              <th className={th}>Customer</th>
              <th className={th}>Joined</th>
              <th className={th}>Orders</th>
              <th className={`${th} text-right`}>Spent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className={td}>
                  {r.name}
                  <span className="block text-xs text-stone">
                    {r.email}
                    {r.phone ? ` · ${r.phone}` : ""}
                  </span>
                </td>
                <td className={`${td} text-stone`}>{r.createdAt.toLocaleDateString("en-GB")}</td>
                <td className={td}>{r.orders}</td>
                <td className={`${td} text-right tabular-nums`}>{formatPrice(r.spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-12 text-center text-sm text-stone">No customers yet.</p>}
      </div>
    </div>
  );
}
