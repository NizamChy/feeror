import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { card, PageHeader } from "@/components/ui";

const PLANNED: Record<string, { title: string; phase: string; body: string }> = {
  returns: { title: "Returns", phase: "Phase 2", body: "Return and exchange requests, refunds, and restocking." },
  coupons: { title: "Coupons", phase: "Phase 3", body: "Percentage, fixed and free-delivery codes with limits and expiry." },
  content: { title: "Content", phase: "Phase 3", body: "Homepage banners, announcement bar, lookbook and policy pages." },
  staff: { title: "Staff", phase: "Phase 3", body: "Invite staff and managers and set their permissions." },
  settings: { title: "Settings", phase: "Phase 2", body: "Store details, delivery zones, payment and courier keys." },
};

export default async function PlannedSection({ params }: PageProps<"/[section]">) {
  await requireRole("staff");
  const info = PLANNED[(await params).section];
  if (!info) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={info.title} />
      <div className={`${card} p-10 text-center`}>
        <p className="text-xs tracking-widest text-oxide uppercase">Planned for {info.phase}</p>
        <p className="mt-3 text-iron">{info.body}</p>
      </div>
    </div>
  );
}
