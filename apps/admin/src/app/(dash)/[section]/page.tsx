import Link from "next/link";
import { notFound } from "next/navigation";
import { Newspaper, Settings, TicketPercent, Undo2, UserCog, type LucideIcon } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { btnSecondary, btnSm, card, EmptyState, PageHeader } from "@/components/ui";

const PLANNED: Record<string, { title: string; phase: string; body: string; icon: LucideIcon }> = {
  returns: { title: "Returns", phase: "Phase 2", body: "Return and exchange requests, refunds, and restocking.", icon: Undo2 },
  coupons: { title: "Coupons", phase: "Phase 3", body: "Percentage, fixed and free-delivery codes with limits and expiry.", icon: TicketPercent },
  content: { title: "Content", phase: "Phase 3", body: "Homepage banners, announcement bar, lookbook and policy pages.", icon: Newspaper },
  staff: { title: "Staff", phase: "Phase 3", body: "Invite staff and managers and set their permissions.", icon: UserCog },
  settings: { title: "Settings", phase: "Phase 2", body: "Store details, delivery zones, payment and courier keys.", icon: Settings },
};

export default async function PlannedSection({ params }: PageProps<"/[section]">) {
  await requireRole("staff");
  const info = PLANNED[(await params).section];
  if (!info) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={info.title} />
      <div className={`${card} animate-fade-up`}>
        <EmptyState
          icon={info.icon}
          title={`Planned for ${info.phase}`}
          description={info.body}
          action={
            <Link href="/" className={`${btnSecondary} ${btnSm}`}>
              Back to dashboard
            </Link>
          }
        />
      </div>
    </div>
  );
}
