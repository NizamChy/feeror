import { CardSkeleton, LoadingPage, PageHeaderSkeleton, TableSkeleton } from "@/components/ui";

export default function Loading() {
  return (
    <LoadingPage width="max-w-5xl">
      <PageHeaderSkeleton />
      <TableSkeleton rows={6} cols={5} />
      <CardSkeleton lines={2} className="mt-6" />
    </LoadingPage>
  );
}
