import type { Metadata } from "next";
import { db, desc, eq, ilike, or, schema, sql, and } from "@feeror/db";
import { formatPrice } from "@feeror/ui/money";
import { requireRole } from "@/lib/auth";
import Link from "next/link";
import { Users } from "lucide-react";
import {
  btnSecondary,
  btnSm,
  EmptyState,
  initials,
  PageHeader,
  SearchForm,
  tableWrap,
  td,
  th,
  tr,
} from "@/components/ui";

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
      spent:
        sql<number>`coalesce(sum(${o.total}) filter (where ${o.status} not in ('cancelled','returned')), 0)`.mapWith(
          Number,
        ),
    })
    .from(u)
    .leftJoin(o, eq(o.userId, u.id))
    .where(
      and(
        eq(u.role, "customer"),
        q ? or(ilike(u.name, `%${q}%`), ilike(u.email, `%${q}%`)) : undefined,
      ),
    )
    .groupBy(u.id)
    .orderBy(desc(u.createdAt))
    .limit(200);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Customers"
        description="Registered accounts. Guest orders appear under Orders."
        action={
          <SearchForm label="Search customers" placeholder="Name or email" defaultValue={q} />
        }
      />
      <div className={tableWrap}>
        {rows.length === 0 ? (
          <EmptyState
            icon={Users}
            title={q ? "No customers match" : "No customers yet"}
            description={
              q
                ? "Try a different name or email."
                : "Accounts created on the storefront appear here."
            }
            action={
              q ? (
                <Link href="/customers" className={`${btnSecondary} ${btnSm}`}>
                  Clear search
                </Link>
              ) : undefined
            }
          />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className={th}>Customer</th>
                <th className={th}>Joined</th>
                <th className={th}>Orders</th>
                <th className={`${th} text-right`}>Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className={tr}>
                  <td className={td}>
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-canvas text-xs font-semibold text-iron"
                      >
                        {initials(r.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium">{r.name}</span>
                        <span className="block text-xs text-stone">
                          {r.email}
                          {r.phone ? ` · ${r.phone}` : ""}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className={`${td} whitespace-nowrap text-stone`}>
                    {r.createdAt.toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" })}
                  </td>
                  <td className={`${td} tabular-nums`}>{r.orders}</td>
                  <td className={`${td} text-right font-medium tabular-nums`}>
                    {formatPrice(r.spent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
