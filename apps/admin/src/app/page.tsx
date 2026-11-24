import { formatPrice } from "@ferror/ui/money";

// Placeholder figures until the dashboard is wired to the database in Phase 1.
const stats = [
  { label: "Today's sales", value: formatPrice(0) },
  { label: "Orders today", value: "0" },
  { label: "Pending orders", value: "0" },
  { label: "Low-stock variants", value: "0" },
];

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl">Dashboard</h1>
      <p className="mt-1 text-sm text-stone">Overview of the store</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded border border-line bg-white p-5">
            <p className="text-xs tracking-wide text-stone uppercase">{s.label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className="rounded border border-line bg-white p-5 lg:col-span-2">
          <h2 className="font-medium">Recent orders</h2>
          <p className="mt-10 mb-10 text-center text-sm text-stone">No orders yet.</p>
        </section>
        <section className="rounded border border-line bg-white p-5">
          <h2 className="font-medium">Getting started</h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-iron">
            <li>Connect the Neon database</li>
            <li>Create categories and size guides</li>
            <li>Add your first product</li>
            <li>Set delivery zones and charges</li>
          </ol>
        </section>
      </div>
    </div>
  );
}
