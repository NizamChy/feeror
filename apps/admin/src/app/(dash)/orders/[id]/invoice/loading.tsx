import { Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading invoice" className="fixed inset-0 z-50 overflow-auto bg-canvas">
      <div className="mx-auto my-10 max-w-2xl space-y-6 rounded-2xl border border-line bg-surface p-10 sm:p-12">
        <div className="flex justify-between border-b border-line pb-8">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-36" />
        </div>
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className={`h-4 ${i % 2 ? "w-2/3" : "w-full"}`} />
        ))}
      </div>
    </div>
  );
}
