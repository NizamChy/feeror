import { CardSkeleton, LoadingPage, PageHeaderSkeleton, Skeleton, TableSkeleton } from "@/components/ui";

/** Dashboard skeleton. */
export default function Loading() {
  return (
    <LoadingPage>
      <PageHeaderSkeleton />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-5">
            <span className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-9 w-9 rounded-full" />
            </span>
            <Skeleton className="h-8 w-28" />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TableSkeleton rows={6} cols={4} />
        </div>
        <CardSkeleton lines={6} />
      </div>
    </LoadingPage>
  );
}
